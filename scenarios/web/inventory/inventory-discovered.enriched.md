# Scenario: Inventory Discovered

## Metadata
- **Module:** Inventory
- **Priority:** P1
- **Type:** web
- **Tags:** web, P1, inventory
- **Source:** scenarios/web/inventory/featurefiles/inventory-discovered.feature
- **Graph Scope:** inventory-assessment:b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0:7fba186e1dcb9ce1998e0896828a3ef1ff0bad9da895fe9f9e0fc7251146a8b1
- **Depends On:** None
- **Produces:** None

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** {{ENV.TEST_USERNAME}} / {{ENV.TEST_PASSWORD}}

## Detail Level: EXPLORER-VERIFIED
Partial live Playwright CLI exploration on 2026-12-04. Captured selectors come from the accessibility snapshot and were checked against the live DOM. The first four scenarios were explored; TC-005 remains blocked by a reset/UI mismatch. On the third fixture/UI investigation, graph approval was revalidated for all 8 scenarios; the approved reset utility succeeded, and a fresh headed Playwright CLI session signed in. The catalogue snapshot still reported the first product row as PRD-001 / Laptop / £500.00 / stock 8, contradicting the approved seed expectation of 10. The port-3000 listener was a Node process whose sanitized process ancestry did not identify this workspace; because the Playwright configuration permits reusing an existing server outside CI, a stale or differently configured server remains a possible explanation, but was not established. The process was not stopped or restarted. No order was submitted and TC-006–TC-008 were not started. ORIGINAL provenance, scenario titles/IDs, step order and SQL assertions are preserved. SQL remains deferred to execution.

## App Behavior: unknown
A valid sign-in changed the URL from `/` to `/products`; the catalogue landmark and data were present in the post-action snapshot. Search updated the results in place without changing the route. Only one route-changing transition was observed, so the rendering classification remains unknown and no timing strategy is inferred.

## Steps

### Scenario: Sign in and view the seeded inventory catalogue
- **Tags:** @TC-001, web, P1, inventory
- **Traces:** login-page, login-api, login-rule, products-page, products-api, seed-fixtures, products-table

### SignInPage (/)
1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
2. Given I am signed out <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInHeading","primary":"role=heading[name=\"Sign in\"]","fallbacks":["text=Sign in","h2"],"type":"text","fingerprint":{"tag":"h2","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=2 -->
3. When I sign in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name=\"Username\"]","fallbacks":["label=Username","#username"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Username","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name=\"Password\"]","fallbacks":["label=Password","#password"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Password","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name=\"Sign in\"]","fallbacks":["text=Sign in","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=3 -->

### ProductsPage (/products)
4. VERIFY: I should see the product catalogue with Laptop, Monitor, and Keyboard <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"catalogueRows","primary":"table tbody tr","fallbacks":["tbody tr","table tr:has(td)"],"type":"structural","fingerprint":{"tag":"tr","id":null,"testId":null,"text":null,"cssPath":"table > tbody > tr"}} -->
   <!-- DISCOVERED: The catalogue is a standard HTML table in the main content region. The Products heading and the three scenario-named product rows were present after sign-in. -->
   <!-- LEDGER:END step=4 -->
5. SQL: verify the seeded product inventory <!-- ORIGINAL -->
   ```text
   QUERY:
   SELECT id, name, stock, price_pence FROM products ORDER BY id;
   EXPECTED:
   PRD-001 | Laptop | 10 | 50000
   PRD-002 | Monitor | 15 | 15000
   PRD-003 | Keyboard | 0 | 2500
   ```
   <!-- SQL: deferred to execution -->

### Scenario: Reject invalid sign-in credentials without changing inventory
- **Tags:** @TC-002, web, P1, inventory
- **Traces:** login-page, login-api, login-rule, seed-fixtures, products-table, orders-table

### SignInPage (/)
1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
2. Given I am signed out <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInHeading","primary":"role=heading[name=\"Sign in\"]","fallbacks":["text=Sign in","h2"],"type":"text","fingerprint":{"tag":"h2","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=2 -->
3. When I submit invalid sign-in credentials <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name=\"Username\"]","fallbacks":["label=Username","#username"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Username","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name=\"Password\"]","fallbacks":["label=Password","#password"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Password","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name=\"Sign in\"]","fallbacks":["text=Sign in","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=3 -->
4. VERIFY: I should remain on the sign-in page and see an invalid-credentials message <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"invalidCredentialsAlert","primary":"role=alert","fallbacks":["[role='alert']","text=Invalid credentials"],"type":"text","fingerprint":{"tag":"p","id":null,"testId":null,"text":"Invalid credentials","cssPath":null}} -->
   <!-- DISCOVERED: Rejected sign-in kept the browser on `/` and displayed an alert with the invalid-credentials response. -->
   <!-- LEDGER:END step=4 -->
5. SQL: verify sign-in rejection made no inventory or order changes <!-- ORIGINAL -->
   ```text
   QUERY:
   SELECT id, stock FROM products ORDER BY id;
   EXPECTED:
   PRD-001 | 10
   PRD-002 | 15
   PRD-003 | 0
   ALSO QUERY:
   SELECT COUNT(*) AS order_count FROM orders;
   EXPECTED:
   0
   ```
   <!-- SQL: deferred to execution -->

### Scenario: Search the catalogue by a case-insensitive product-name fragment
- **Tags:** @TC-003, web, P1, inventory
- **Traces:** products-page, catalogue-flow, products-api, product-search-rule, seed-fixtures, products-table

### SignInPage (/)
1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name=\"Username\"]","fallbacks":["label=Username","#username"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Username","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name=\"Password\"]","fallbacks":["label=Password","#password"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Password","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name=\"Sign in\"]","fallbacks":["text=Sign in","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=2 -->

### ProductsPage (/products)
3. When I search products for "lap" <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"productSearchInput","primary":"role=textbox[name=\"Search products\"]","fallbacks":["#search","input[placeholder='Name or product ID']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Search products","cssPath":null}} -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"productSearchButton","primary":"role=button[name=\"Search\"]","fallbacks":["text=Search","button.primary"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Search","cssPath":null}} -->
   <!-- DISCOVERED: Search was submitted with Enter from the observed search field. Results updated in place; the browser remained on `/products`. -->
   <!-- LEDGER:END step=3 -->
4. VERIFY: the catalogue should show Laptop and no other product <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"catalogueRows","primary":"table tbody tr","fallbacks":["tbody tr","table tr:has(td)"],"type":"structural","fingerprint":{"tag":"tr","id":null,"testId":null,"text":null,"cssPath":"table > tbody > tr"}} -->
   <!-- DISCOVERED: After filtering, the table contained one data row and the Laptop cell; Monitor and Keyboard cells were absent. -->
   <!-- LEDGER:END step=4 -->
5. SQL: verify the matching fixture row and unchanged inventory <!-- ORIGINAL -->
   ```text
   QUERY:
   SELECT id, name, stock, price_pence FROM products WHERE instr(lower(name), lower('lap')) > 0 OR instr(lower(id), lower('lap')) > 0 ORDER BY id;
   EXPECTED:
   PRD-001 | Laptop | 10 | 50000
   ALSO QUERY:
   SELECT id, stock FROM products ORDER BY id;
   EXPECTED:
   PRD-001 | 10
   PRD-002 | 15
   PRD-003 | 0
   ```
   <!-- SQL: deferred to execution -->

### Scenario: Create a two-unit Laptop order and verify its persisted total and stock change
- **Tags:** @TC-004, web, P1, inventory
- **Traces:** create-order-page, order-flow, order-create-api, order-input-validation, order-product-exists-rule, order-stock-rule, order-total-rule, seed-fixtures, products-table, orders-table
- **Source-trace assumption:** The SQL runner binds :ui_order_id to the order ID captured from the UI confirmation; the ID is not predetermined.

### SignInPage (/)
1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name=\"Username\"]","fallbacks":["label=Username","#username"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Username","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name=\"Password\"]","fallbacks":["label=Password","#password"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Password","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name=\"Sign in\"]","fallbacks":["text=Sign in","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=2 -->

### ProductsPage (/products)
   <!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name=\"New order\"]","fallbacks":["a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"New order","cssPath":null}} -->
### CreateOrderPage (/orders/new)
3. SQL: record Laptop stock before ordering <!-- ORIGINAL -->
   ```text
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-001';
   EXPECTED:
   10
   ```
   <!-- SQL: deferred to execution -->
4. When I create an order for 2 Laptop units <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"productSelect","primary":"role=combobox[name=\"Product\"]","fallbacks":["#product","select"],"type":"select","fingerprint":{"tag":"select","id":null,"testId":null,"text":"Product","cssPath":null}} -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"quantityInput","primary":"role=spinbutton[name=\"Quantity\"]","fallbacks":["#quantity","input[type='number']"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Quantity","cssPath":null}} -->
   <!-- ELEMENT: {"page":"CreateOrderPage","key":"placeOrderButton","primary":"role=button[name=\"Place order\"]","fallbacks":["text=Place order","button.primary"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Place order","cssPath":null}} -->
   <!-- DISCOVERED: The order page loads a product selector, numeric quantity input, and order summary. The selected product summary updates in place. -->
   <!-- LEDGER:END step=4 -->

### OrderConfirmationPage (/orders/new)
5. VERIFY: the confirmation should show the actual order ID, quantity 2, total £1,000.00, and remaining stock 8 <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderConfirmationHeading","primary":"role=heading[name=\"Order confirmation\"]","fallbacks":["text=Order confirmation","h1"],"type":"text","fingerprint":{"tag":"h1","id":null,"testId":null,"text":"Order confirmation","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderConfirmationStatus","primary":"role=status","fallbacks":[".success","text=Order created successfully"],"type":"text","fingerprint":{"tag":"p","id":null,"testId":null,"text":"Order created successfully","cssPath":null}} -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderConfirmationValues","primary":"dl dd","fallbacks":["dl dt + dd","main dl dd"],"type":"structural","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":"main dl > dd"}} -->
   <!-- DISCOVERED: The successful order remains on `/orders/new` and replaces the form with an Order confirmation heading, success status, and labeled definition list. -->
   <!-- LEDGER:END step=5 -->
6. CAPTURE: the displayed order ID as {{ui_order_id}} <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"OrderConfirmationPage","key":"orderIdValue","primary":"dl dt:nth-of-type(1) + dd","fallbacks":["dl dd:nth-of-type(1)","main dl dd:first-of-type"],"type":"text","fingerprint":{"tag":"dd","id":null,"testId":null,"text":null,"cssPath":"main dl > dd"}} -->
   <!-- LEDGER:END step=6 -->
7. SQL: verify the order using the captured UI order ID and verify stock after ordering <!-- ORIGINAL -->
   ```text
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
   <!-- SQL: deferred to execution -->

### Scenario: Create an order for exactly all remaining Monitor stock
- **Tags:** @TC-005, web, P1, inventory
- **Traces:** create-order-page, order-flow, order-create-api, order-stock-rule, order-total-rule, schema-invariants, seed-fixtures, products-table, orders-table
- **Source-trace assumption:** The SQL runner binds :ui_order_id to the order ID captured from the UI confirmation; the ID is not predetermined.

### SignInPage (/)
1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name=\"Username\"]","fallbacks":["label=Username","#username"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Username","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name=\"Password\"]","fallbacks":["label=Password","#password"],"type":"input","fingerprint":{"tag":"input","id":null,"testId":null,"text":"Password","cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name=\"Sign in\"]","fallbacks":["text=Sign in","button[type='submit']"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=2 -->

### ProductsPage (/products)
   <!-- ELEMENT: {"page":"ProductsPage","key":"newOrderLink","primary":"role=link[name=\"New order\"]","fallbacks":["a[href='/orders/new']","text=New order"],"type":"link","fingerprint":{"tag":"a","id":null,"testId":null,"text":"New order","cssPath":null}} -->
### CreateOrderPage (/orders/new)
3. SQL: record Monitor stock before ordering <!-- ORIGINAL -->
   ```text
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-002';
   EXPECTED:
   15
   ```
   <!-- SQL: deferred to execution -->
4. When I create an order for 15 Monitor units <!-- ORIGINAL -->
   <!-- BLOCKED: Third fixture/UI investigation on 2026-12-04: graph approval remained valid for all 8 scenarios. After the approved reset utility returned success, a fresh headed Playwright CLI session signed in; snapshot-query structure evidence from page-2026-12-04T19-59-09-116Z.yml showed the first catalogue row as PRD-001 / Laptop / £500.00 / stock 8 (approved seed expectation 10). The mismatch persisted. The port-3000 Node server could not be identified as this workspace's app from sanitized process metadata; reuseExistingServer is enabled outside CI, so staleness is possible but unproven. It was not stopped or restarted. No order was submitted; SQL was not run. -->
5. VERIFY: the confirmation should show the actual order ID, quantity 15, total £2,250.00, and remaining stock 0 <!-- ORIGINAL -->
   <!-- BLOCKED: Blocked by step 4; no order confirmation was produced or verified. -->
6. CAPTURE: the displayed order ID as {{ui_order_id}} <!-- ORIGINAL -->
   <!-- BLOCKED: Blocked by step 4; no UI order ID was available to capture. -->
7. SQL: verify the boundary order by captured UI order ID and verify stock after ordering <!-- ORIGINAL -->
   ```text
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
   <!-- SQL: deferred to execution -->

### Scenario: Reject an order for an out-of-stock Keyboard without writes
- **Tags:** @TC-006, web, P1, inventory
- **Traces:** create-order-page, order-flow, order-create-api, order-stock-rule, seed-fixtures, products-table, orders-table

1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
   <!-- BLOCKED: Exploration stopped after TC-005 exposed a fixture/UI inventory mismatch; this independent scenario was not started. -->
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
   <!-- BLOCKED: Not explored because the independent scenario was not started. -->
3. When I attempt to create an order for 1 Keyboard unit <!-- ORIGINAL -->
   <!-- BLOCKED: Not explored because the independent scenario was not started. -->
4. VERIFY: I should see an insufficient-inventory error and no order confirmation <!-- ORIGINAL -->
   <!-- BLOCKED: Not explored because the independent scenario was not started. -->
5. SQL: verify out-of-stock rejection leaves stock unchanged and creates no order <!-- ORIGINAL -->
   ```text
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-003';
   EXPECTED:
   0
   ALSO QUERY:
   SELECT COUNT(*) AS order_count FROM orders;
   EXPECTED:
   0
   ```
   <!-- SQL: deferred to execution -->

### Scenario: Reject a Laptop order exceeding available stock without writes
- **Tags:** @TC-007, web, P1, inventory
- **Traces:** create-order-page, order-flow, order-create-api, order-stock-rule, seed-fixtures, products-table, orders-table

1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
   <!-- BLOCKED: Exploration stopped after TC-005 exposed a fixture/UI inventory mismatch; this independent scenario was not started. -->
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
   <!-- BLOCKED: Not explored because the independent scenario was not started. -->
3. When I attempt to create an order for 11 Laptop units <!-- ORIGINAL -->
   <!-- BLOCKED: Not explored because the independent scenario was not started. -->
4. VERIFY: I should see an insufficient-inventory error and no order confirmation <!-- ORIGINAL -->
   <!-- BLOCKED: Not explored because the independent scenario was not started. -->
5. SQL: verify over-stock rejection leaves the original stock and creates no order <!-- ORIGINAL -->
   ```text
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-001';
   EXPECTED:
   10
   ALSO QUERY:
   SELECT COUNT(*) AS order_count FROM orders;
   EXPECTED:
   0
   ```
   <!-- SQL: deferred to execution -->

### Scenario: Reject a zero-quantity order without writes
- **Tags:** @TC-008, web, P1, inventory
- **Traces:** create-order-page, order-flow, order-create-api, order-input-validation, seed-fixtures, products-table, orders-table

1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
   <!-- BLOCKED: Exploration stopped after TC-005 exposed a fixture/UI inventory mismatch; this independent scenario was not started. -->
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
   <!-- BLOCKED: Not explored because the independent scenario was not started. -->
3. When I attempt to create an order for 0 Laptop units <!-- ORIGINAL -->
   <!-- BLOCKED: Not explored because the independent scenario was not started. -->
4. VERIFY: I should see a positive-integer quantity validation message and no order confirmation <!-- ORIGINAL -->
   <!-- BLOCKED: Not explored because the independent scenario was not started. -->
5. SQL: verify invalid quantity leaves stock unchanged and creates no order <!-- ORIGINAL -->
   ```text
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-001';
   EXPECTED:
   10
   ALSO QUERY:
   SELECT COUNT(*) AS order_count FROM orders;
   EXPECTED:
   0
   ```
   <!-- SQL: deferred to execution -->
