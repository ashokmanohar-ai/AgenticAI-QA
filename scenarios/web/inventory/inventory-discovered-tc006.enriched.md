# Scenario: Reject an order for an out-of-stock Keyboard without writes

## Metadata
- **Module:** Inventory orders
- **Priority:** P1
- **Type:** web
- **Tags:** @TC-006
- **Traces (factIds):** create-order-page, order-flow, order-create-api, order-stock-rule, seed-fixtures, products-table, orders-table
- **Depends On:** None
- **Produces:** None

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** {{ENV.TEST_USERNAME}} / {{ENV.TEST_PASSWORD}}

## Detail Level: EXPLORER-VERIFIED
Steps verified during live Playwright CLI exploration on 2026-12-04. The out-of-stock Keyboard attempt produced the expected error and left the create-order page visible. SQL was not executed.

## App Behavior: unknown
Sign-in navigated to /products and the New order link navigated to /orders/new. The rejected submission updated the form in place. Only this flow's route changes were observed, so the app-level classification is unknown.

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
3. When I attempt to create an order for 1 Keyboard unit <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name='New order']","fallbacks":["main a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->

### CreateOrderPage (/orders/new)
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"productSelect","primary":"role=combobox[name='Product']","fallbacks":["label=Product","select"],"type":"select","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"quantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["label=Quantity","role=spinbutton"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Quantity","cssPath":null}} -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["text=Place order","role=button"],"type":"button","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Place order","cssPath":null}} -->
   <!-- DISCOVERED: Selecting a product and entering a quantity updates the order summary in place; the summary exposes the selected product's available stock. -->
   <!-- LEDGER:END step=3 -->
4. VERIFY: I should see an insufficient-inventory error and no order confirmation <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"insufficientInventoryAlert","primary":"[role=alert]","fallbacks":["text=Insufficient inventory","role=alert"],"type":"text","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Insufficient inventory","cssPath":null}} -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"createOrderHeading","primary":"role=heading[name='Create order']","fallbacks":["h1:has-text('Create order')","text=Create order"],"type":"text","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Create order","cssPath":null}} -->
   <!-- DISCOVERED: Submitting a quantity for an out-of-stock product shows an inline insufficient-inventory alert and keeps the create-order page rather than showing a confirmation. -->
   <!-- LEDGER:END step=4 -->
5. SQL: verify out-of-stock rejection leaves stock unchanged and creates no order <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-003';
   EXPECTED:
   0
   ALSO QUERY:
   SELECT COUNT(*) AS order_count FROM orders;
   EXPECTED:
   0
   ```
