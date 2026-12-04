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

## Steps

### Scenario: Sign in and view the seeded inventory catalogue
- **Tags:** @TC-001, web, P1, inventory
- **Traces:** login-page, login-api, login-rule, products-page, products-api, seed-fixtures, products-table

1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
2. Given I am signed out <!-- ORIGINAL -->
3. When I sign in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
4. VERIFY: I should see the product catalogue with Laptop, Monitor, and Keyboard <!-- ORIGINAL -->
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

1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
2. Given I am signed out <!-- ORIGINAL -->
3. When I submit invalid sign-in credentials <!-- ORIGINAL -->
4. VERIFY: I should remain on the sign-in page and see an invalid-credentials message <!-- ORIGINAL -->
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

1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
3. When I search products for "lap" <!-- ORIGINAL -->
4. VERIFY: the catalogue should show Laptop and no other product <!-- ORIGINAL -->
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

1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
3. SQL: record Laptop stock before ordering <!-- ORIGINAL -->
   ```text
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-001';
   EXPECTED:
   10
   ```
   <!-- SQL: deferred to execution -->
4. When I create an order for 2 Laptop units <!-- ORIGINAL -->
5. VERIFY: the confirmation should show the actual order ID, quantity 2, total £1,000.00, and remaining stock 8 <!-- ORIGINAL -->
6. CAPTURE: the displayed order ID as {{ui_order_id}} <!-- ORIGINAL -->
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

1. Given the synthetic inventory is reset <!-- ORIGINAL --> <!-- FIXTURE: reset beforeEach; not a UI action -->
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
3. SQL: record Monitor stock before ordering <!-- ORIGINAL -->
   ```text
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-002';
   EXPECTED:
   15
   ```
   <!-- SQL: deferred to execution -->
4. When I create an order for 15 Monitor units <!-- ORIGINAL -->
5. VERIFY: the confirmation should show the actual order ID, quantity 15, total £2,250.00, and remaining stock 0 <!-- ORIGINAL -->
6. CAPTURE: the displayed order ID as {{ui_order_id}} <!-- ORIGINAL -->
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
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
3. When I attempt to create an order for 1 Keyboard unit <!-- ORIGINAL -->
4. VERIFY: I should see an insufficient-inventory error and no order confirmation <!-- ORIGINAL -->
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
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
3. When I attempt to create an order for 11 Laptop units <!-- ORIGINAL -->
4. VERIFY: I should see an insufficient-inventory error and no order confirmation <!-- ORIGINAL -->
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
2. Given I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
3. When I attempt to create an order for 0 Laptop units <!-- ORIGINAL -->
4. VERIFY: I should see a positive-integer quantity validation message and no order confirmation <!-- ORIGINAL -->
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

## Detail Level: GHERKIN-SOURCE
Converted from the human-approved Gherkin feature. No browser interaction, selector, navigation path, or SQL execution was performed; the Explorer must discover UI specifics and the SQL assertions remain deferred to execution.

## Notes for Explorer
- Preserve the eight source scenario names, @TC tags, graph fact traces, and independent reset precondition for every scenario.
- Treat each reset as a beforeEach fixture action, not as browser interaction.
- Preserve the SQL blocks and expected business outcomes exactly; they are read-only assertions deferred to execution, not browser VERIFY steps.
- Bind :ui_order_id only to the actual order ID captured from the UI confirmation in @TC-004 and @TC-005; no predetermined ID is valid.
- No UI selectors or navigation details are specified by this source. Discover them during exploration rather than inferring them here.
