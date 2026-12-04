# Scenario: Create a two-unit Laptop order and verify its persisted total and stock change

## Metadata
- **Module:** Inventory orders
- **Priority:** P1
- **Type:** web
- **Tags:** @TC-004
- **Traces:** create-order-page, order-flow, order-create-api, order-input-validation, order-product-exists-rule, order-stock-rule, order-total-rule, seed-fixtures, products-table, orders-table
- **Depends On:** None
- **Produces:** None

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** {{ENV.TEST_USERNAME}} / {{ENV.TEST_PASSWORD}}

## Detail Level: EXPLORER-VERIFIED
Steps verified during live Playwright CLI exploration on 2026-12-04. Selectors were derived from the live accessibility snapshots; confirmation value selectors were validated against the live DOM, and existing login/catalogue locator keys were reused. SQL assertions remain deferred to test execution.

## App Behavior: unknown
The login and catalogue transitions reached their expected destination content in the completed CLI actions, but URL/content timing was not instrumented sufficiently to classify rendering behavior. Quantity changes update the order summary in place; submission replaces the form with confirmation content without changing `/orders/new`. Prefer destination URL plus visible heading/landmark waits for route changes and a confirmation-heading wait after submission; no `networkidle` requirement was established.

## Steps

### LoginPage (/)
1. Given the synthetic inventory is reset <!-- FIXTURE: reset fixture precondition; not a UI action --> <!-- ORIGINAL -->
2. And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"LoginPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["input[name='username']","input[placeholder='Username']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"LoginPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["input[name='password']","input[placeholder='Password']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"LoginPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["button[type='submit']","text=Sign in"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=2 -->

### ProductsPage (/products)
<!-- UI OBSERVATION: Before ordering, the catalogue table displayed Laptop stock 10. This is browser evidence only; the SQL assertion remains deferred. -->
3. SQL: record Laptop stock before ordering <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-001';
   EXPECTED:
   10
   ```
4. When I create an order for 2 Laptop units <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name='New order']","fallbacks":["main a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":null,"id":null,"testId":null,"text":"New order","cssPath":null}} -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"productRows","primary":"tbody tr","fallbacks":["table tbody tr","tr"],"type":"structural","fingerprint":{"tag":"tr","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- UI OBSERVATION: Laptop was already selected on the order form; the user-visible selection was confirmed before submission. -->
   <!-- DISCOVERED: The catalogue is a standard HTML table with stock in the fourth data column. The New order link navigates to /orders/new. -->

### CreateOrderPage (/orders/new)
<!-- CONTINUATION: Step 4 continues on the order form. -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"quantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["label=Quantity","role=spinbutton"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Quantity","cssPath":null}} -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["text=Place order","role=button"],"type":"button","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Place order","cssPath":null}} -->
   <!-- LEDGER:END step=4 -->
   <!-- DISCOVERED: Updating quantity recalculates the order summary in place; placing the order changes the page content to a confirmation state on the same route. -->

### OrderConfirmationPage (/orders/new)
5. VERIFY: the confirmation should show the actual order ID, quantity 2, total £1,000.00, and remaining stock 8 <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderIdValue","primary":"dl > dt:has-text('Order ID') + dd","fallbacks":["dl dd:nth-of-type(1)","xpath=//dt[normalize-space(.)='Order ID']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderProductValue","primary":"dl > dt:has-text('Product') + dd","fallbacks":["dl dd:nth-of-type(2)","xpath=//dt[normalize-space(.)='Product']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderQuantityValue","primary":"dl > dt:has-text('Quantity') + dd","fallbacks":["dl dd:nth-of-type(3)","xpath=//dt[normalize-space(.)='Quantity']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderTotalValue","primary":"dl > dt:has-text('Total') + dd","fallbacks":["dl dd:nth-of-type(4)","xpath=//dt[normalize-space(.)='Total']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"remainingStockValue","primary":"dl > dt:has-text('Remaining stock') + dd","fallbacks":["dl dd:nth-of-type(5)","xpath=//dt[normalize-space(.)='Remaining stock']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- LEDGER:END step=5 -->
6. CAPTURE: the displayed order ID as {{ui_order_id}} <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"capturedOrderId","alias_of":"orderIdValue","primary":"dl > dt:has-text('Order ID') + dd","fallbacks":["dl dd:nth-of-type(1)","xpath=//dt[normalize-space(.)='Order ID']/following-sibling::dd[1]"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- LEDGER:END step=6 -->
   <!-- DISCOVERED: capturedOrderId is an alias for orderIdValue because the CAPTURE step reads the same displayed order-ID field. -->
7. SQL: verify the order using the captured UI order ID and verify stock after ordering <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
   BIND :ui_order_id FROM the order ID captured from the UI
   QUERY:
   SELECT id, product_id, quantity, total_pence FROM orders WHERE id = :ui_order_id;
   EXPECTED:
   :ui_order_id | PRD-001 | 2 | 100000
   ALSO QUERY:
   SELECT stock FROM products WHERE id = 'PRD-001';
   EXPECTED:
   8
   ```
