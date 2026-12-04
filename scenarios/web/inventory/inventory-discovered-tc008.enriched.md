# Scenario: Reject a zero-quantity order without writes

## Metadata
- **Module:** Inventory orders
- **Priority:** P1
- **Type:** web
- **Tags:** @TC-008
- **Traces (factIds):** create-order-page, order-flow, order-create-api, order-input-validation, seed-fixtures, products-table, orders-table
- **Depends On:** None
- **Produces:** None

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** {{ENV.TEST_USERNAME}} / {{ENV.TEST_PASSWORD}}

## Detail Level: EXPLORER-VERIFIED
Steps verified during live Playwright CLI exploration on 2026-12-04. The zero quantity was submitted through the UI and displayed the expected positive-integer validation error without confirmation. SQL was not executed.

## App Behavior: unknown
Sign-in navigated to /products and the New order link navigated to /orders/new. Invalid quantity submission updated the form in place. Only this flow's route transitions were observed, so the app-level classification is unknown.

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
3. When I attempt to create an order for 0 Laptop units <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name='New order']","fallbacks":["main a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->

### CreateOrderPage (/orders/new)
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"quantityInput","primary":"role=spinbutton[name='Quantity']","fallbacks":["label=Quantity","role=spinbutton"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Quantity","cssPath":null}} -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"placeOrderButton","primary":"role=button[name='Place order']","fallbacks":["text=Place order","role=button"],"type":"button","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Place order","cssPath":null}} -->
   <!-- DISCOVERED: The estimated total updates in place from the selected product and entered quantity; a zero quantity renders a dash in the estimate before submission. -->
   <!-- LEDGER:END step=3 -->
4. VERIFY: I should see a positive-integer quantity validation message and no order confirmation <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"positiveQuantityAlert","primary":"[role=alert]","fallbacks":["text=Quantity must be a positive integer","role=alert"],"type":"text","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Quantity must be a positive integer","cssPath":null}} -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"createOrderHeading","primary":"role=heading[name='Create order']","fallbacks":["h1:has-text('Create order')","text=Create order"],"type":"text","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Create order","cssPath":null}} -->
   <!-- DISCOVERED: Submitting zero displays an inline positive-integer validation alert and keeps the create-order page rather than showing confirmation. -->
   <!-- LEDGER:END step=4 -->
5. SQL: verify invalid quantity leaves stock unchanged and creates no order <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-001';
   EXPECTED:
   10
   ALSO QUERY:
   SELECT COUNT(*) AS order_count FROM orders;
   EXPECTED:
   0
   ```
