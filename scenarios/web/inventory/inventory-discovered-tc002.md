# Scenario: Reject invalid sign-in credentials without changing inventory

## Metadata
- **Module:** Inventory sign-in
- **Priority:** P1
- **Type:** web
- **Tags:** @TC-002
- **Traces (factIds):** login-page, login-api, login-rule, seed-fixtures, products-table, orders-table
- **Depends On:** None
- **Produces:** None

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** Invalid credential values are not specified in the source scenario.

## Steps
1. Given the synthetic inventory is reset <!-- FIXTURE: reset fixture precondition; not a UI action --> <!-- ORIGINAL -->
2. And I am signed out <!-- ORIGINAL -->
3. When I submit invalid sign-in credentials <!-- ORIGINAL -->
4. VERIFY: I should remain on the sign-in page and see an invalid-credentials message <!-- ORIGINAL -->
5. SQL: verify sign-in rejection made no inventory or order changes <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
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

## Source Trace
- **Feature:** scenarios/web/inventory/featurefiles/inventory-discovered.feature
- **Source tag:** @TC-002
- **Graph scope:** inventory-assessment:b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0:7fba186e1dcb9ce1998e0896828a3ef1ff0bad9da895fe9f9e0fc7251146a8b1
- **Context revision:** b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0
- **Graph hash:** 7fba186e1dcb9ce1998e0896828a3ef1ff0bad9da895fe9f9e0fc7251146a8b1

## Detail Level: HIGH-LEVEL (Explorer will discover specifics)
The approved Gherkin defines the flow and assertions. No selectors, waits, or invalid credential values are inferred.

## Notes for Explorer
- This output contains only the approved @TC-002 scenario; no browser discovery was performed during enrichment.
- Treat the reset as the fixture precondition, not a browser action.
- Execute the SQL step as a read-only assertion during the test run; it is deferred here and has not been executed during enrichment.
- The source does not specify the literal invalid credential values; do not substitute the valid credentials from the environment example.