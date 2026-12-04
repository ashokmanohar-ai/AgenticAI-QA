# Scenario: Reject a Laptop order exceeding available stock without writes

## Metadata
- **Module:** Inventory orders
- **Priority:** P1
- **Type:** web
- **Tags:** @TC-007
- **Traces (factIds):** create-order-page, order-flow, order-create-api, order-stock-rule, seed-fixtures, products-table, orders-table
- **Depends On:** None
- **Produces:** None

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** {{ENV.TEST_USERNAME}} / {{ENV.TEST_PASSWORD}}

## Steps
1. Given the synthetic inventory is reset <!-- FIXTURE: reset fixture precondition; not a UI action --> <!-- ORIGINAL -->
2. And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
3. When I attempt to create an order for 11 Laptop units <!-- ORIGINAL -->
4. VERIFY: I should see an insufficient-inventory error and no order confirmation <!-- ORIGINAL -->
5. SQL: verify over-stock rejection leaves the original stock and creates no order <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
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

## Source Trace
- **Feature:** scenarios/web/inventory/featurefiles/inventory-discovered.feature
- **Source tag:** @TC-007
- **Graph scope:** inventory-assessment:b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0:7fba186e1dcb9ce1998e0896828a3ef1ff0bad9da895fe9f9e0fc7251146a8b1
- **Context revision:** b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0
- **Graph hash:** 7fba186e1dcb9ce1998e0896828a3ef1ff0bad9da895fe9f9e0fc7251146a8b1

## Detail Level: HIGH-LEVEL (Explorer will discover specifics)
The approved Gherkin defines the flow and assertions. No selectors or waits are inferred.

## Notes for Explorer
- This output contains only the approved @TC-007 scenario; no browser discovery was performed during enrichment.
- Treat the reset as the fixture precondition, not a browser action.
- Execute the SQL step as a read-only assertion during the test run; it is deferred here and has not been executed during enrichment.