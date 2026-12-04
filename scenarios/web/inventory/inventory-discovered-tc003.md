# Scenario: Search the catalogue by a case-insensitive product-name fragment

## Metadata
- **Module:** Inventory catalogue
- **Priority:** P1
- **Type:** web
- **Tags:** @TC-003
- **Traces (factIds):** products-page, catalogue-flow, products-api, product-search-rule, seed-fixtures, products-table
- **Depends On:** None
- **Produces:** None

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** {{ENV.TEST_USERNAME}} / {{ENV.TEST_PASSWORD}}

## Steps
1. Given the synthetic inventory is reset <!-- FIXTURE: reset fixture precondition; not a UI action --> <!-- ORIGINAL -->
2. And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
3. When I search products for "lap" <!-- ORIGINAL -->
4. VERIFY: the catalogue should show Laptop and no other product <!-- ORIGINAL -->
5. SQL: verify the matching fixture row and unchanged inventory <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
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

## Source Trace
- **Feature:** scenarios/web/inventory/featurefiles/inventory-discovered.feature
- **Source tag:** @TC-003
- **Graph scope:** inventory-assessment:b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0:7fba186e1dcb9ce1998e0896828a3ef1ff0bad9da895fe9f9e0fc7251146a8b1
- **Context revision:** b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0
- **Graph hash:** 7fba186e1dcb9ce1998e0896828a3ef1ff0bad9da895fe9f9e0fc7251146a8b1

## Detail Level: HIGH-LEVEL (Explorer will discover specifics)
The approved Gherkin defines the flow and assertions. No selectors or waits are inferred.

## Notes for Explorer
- This output contains only the approved @TC-003 scenario; no browser discovery was performed during enrichment.
- Treat the reset as the fixture precondition, not a browser action.
- Execute the SQL step as a read-only assertion during the test run; it is deferred here and has not been executed during enrichment.