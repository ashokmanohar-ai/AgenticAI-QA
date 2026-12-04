# Scenario: Create an order for exactly all remaining Monitor stock

## Metadata
- **Module:** Inventory orders
- **Priority:** P1
- **Type:** web
- **Tags:** @TC-005
- **Traces (factIds):** create-order-page, order-flow, order-create-api, order-stock-rule, order-total-rule, schema-invariants, seed-fixtures, products-table, orders-table
- **Depends On:** None
- **Produces:** None

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** {{ENV.TEST_USERNAME}} / {{ENV.TEST_PASSWORD}}

## Detail Level: EXPLORER-VERIFIED
Steps verified during live Playwright CLI exploration on 2026-12-04. Product, quantity, submit, and confirmation elements were captured and checked in the UI. The confirmation order ID was read from the page; no SQL was run.

## App Behavior: unknown
Sign-in navigated to /products, the order link navigated to /orders/new, and order submission replaced the form with confirmation at the same route. Only this flow's route transitions were observed; app-level rendering classification remains unknown.

## Steps

### SignInPage (/)
1. Given the synthetic inventory is reset <!-- FIXTURE: reset fixture precondition; not a UI action --> <!-- ORIGINAL -->
2. And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["input[name='username']","input[placeholder='Username']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["input[name='password']","input[placeholder='Password']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["button[type='submit']","text=Sign in"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- DISCOVERED: Successful sign-in navigates to /products. -->
   <!-- LEDGER:END step=2 -->

### ProductsPage (/products)
3. SQL: record Monitor stock before ordering <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-002';
   EXPECTED:
   15
   ```
4. When I create an order for 15 Monitor units <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name='New order']","fallbacks":["main a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->

### CreateOrderPage (/orders/new)
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"productSelect","primary":"role=combobox[name='Product']","fallbacks":["label=Product","select"],"type":"select","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"quantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["label=Quantity","role=spinbutton"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Quantity","cssPath":null}} -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["text=Place order","role=button"],"type":"button","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Place order","cssPath":null}} -->
   <!-- DISCOVERED: The form selection and quantity update the order summary in place; the summary displays the calculated estimated total. -->
   <!-- LEDGER:END step=4 -->
5. VERIFY: the confirmation should show the actual order ID, quantity 15, total £2,250.00, and remaining stock 0 <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderIdValue","primary":"dl > dt:has-text('Order ID') + dd","fallbacks":["dl dd:nth-of-type(1)","xpath=//dt[normalize-space(.)='Order ID']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderQuantityValue","primary":"dl > dt:has-text('Quantity') + dd","fallbacks":["dl dd:nth-of-type(3)","xpath=//dt[normalize-space(.)='Quantity']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderTotalValue","primary":"dl > dt:has-text('Total') + dd","fallbacks":["dl dd:nth-of-type(4)","xpath=//dt[normalize-space(.)='Total']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"remainingStockValue","primary":"dl > dt:has-text('Remaining stock') + dd","fallbacks":["dl dd:nth-of-type(5)","xpath=//dt[normalize-space(.)='Remaining stock']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderSuccessStatus","primary":"role=status[name='Order created successfully']","fallbacks":["[role='status']","text=Order created successfully"],"type":"text","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Order created successfully","cssPath":null}} -->
   <!-- DISCOVERED: A successful submission displays an inline confirmation with an actual order identifier, quantity, total, and remaining stock. -->
   <!-- LEDGER:END step=5 -->
6. CAPTURE: the displayed order ID as {{ui_order_id}} <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"capturedOrderId","primary":"dl > dt:has-text('Order ID') + dd","fallbacks":["dl dd:nth-of-type(1)","xpath=//dt[normalize-space(.)='Order ID']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- DISCOVERED: The displayed order ID is generated by the application and was captured from the confirmation UI for the deferred SQL correlation. -->
   <!-- LEDGER:END step=6 -->
7. SQL: verify the boundary order by captured UI order ID and verify stock after ordering <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
   BIND :ui_order_id FROM the order ID captured from the UI
   QUERY:
   SELECT id, product_id, quantity, total_pence FROM orders WHERE id = :ui_order_id;
   EXPECTED:
   :ui_order_id | PRD-002 | 15 | 225000
   ALSO QUERY:
   SELECT stock FROM products WHERE id = 'PRD-002';
   EXPECTED:
   0
   ```
