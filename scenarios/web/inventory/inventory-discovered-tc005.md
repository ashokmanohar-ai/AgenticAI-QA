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

## Steps
1. Given the synthetic inventory is reset <!-- FIXTURE: reset fixture precondition; not a UI action --> <!-- ORIGINAL -->
2. And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
3. SQL: record Monitor stock before ordering <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
   QUERY:
   SELECT stock FROM products WHERE id = 'PRD-002';
   EXPECTED:
   15
   ```
4. When I create an order for 15 Monitor units <!-- ORIGINAL -->
5. VERIFY: the confirmation should show the actual order ID, quantity 15, total £2,250.00, and remaining stock 0 <!-- ORIGINAL -->
6. CAPTURE: the displayed order ID as {{ui_order_id}} <!-- ORIGINAL -->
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

## Source Trace
- **Feature:** scenarios/web/inventory/featurefiles/inventory-discovered.feature
- **Source tag:** @TC-005
- **Graph scope:** inventory-assessment:b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0:7fba186e1dcb9ce1998e0896828a3ef1ff0bad9da895fe9f9e0fc7251146a8b1
- **Context revision:** b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0
- **Graph hash:** 7fba186e1dcb9ce1998e0896828a3ef1ff0bad9da895fe9f9e0fc7251146a8b1

## Detail Level: HIGH-LEVEL (Explorer will discover specifics)
The approved Gherkin defines the flow and assertions. The order ID is captured from the UI and is not predetermined. No selectors or waits are inferred.

## Notes for Explorer
- This output contains only the approved @TC-005 scenario; no browser discovery was performed during enrichment.
- Treat the reset as the fixture precondition, not a browser action.
- Execute both SQL steps as read-only assertions during the test run; they are deferred here and have not been executed during enrichment.
- Bind `:ui_order_id` to the order ID captured from the UI confirmation; the ID is dynamic and is not predetermined.