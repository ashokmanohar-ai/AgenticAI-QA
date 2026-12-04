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

## Steps
1. Given the synthetic inventory is reset <!-- FIXTURE: reset fixture precondition; not a UI action --> <!-- ORIGINAL -->
2. And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
3. SQL: record Laptop stock before ordering <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-001';
   EXPECTED:
   10
   ```
4. When I create an order for 2 Laptop units <!-- ORIGINAL -->
5. VERIFY: the confirmation should show the actual order ID, quantity 2, total £1,000.00, and remaining stock 8 <!-- ORIGINAL -->
6. CAPTURE: the displayed order ID as {{ui_order_id}} <!-- ORIGINAL -->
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

## Detail Level: HIGH-LEVEL (Explorer will discover specifics)
The approved Gherkin defines the flow and assertions. The Explorer will discover UI navigation, selectors, and timing; no selectors or waits are assumed here.

## Notes for Explorer
- This output contains only the approved @TC-004 scenario.
- Treat the reset as the fixture precondition, not a browser action.
- Execute both SQL steps as read-only assertions during the test run; they are deferred here and have not been executed during enrichment.
- Bind `:ui_order_id` to the order ID captured from the UI confirmation; the ID is dynamic and is not predetermined.
- Do not infer selectors or report browser evidence before exploration.
