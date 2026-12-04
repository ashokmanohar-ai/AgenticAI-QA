# Scenario: Sign in and view the seeded inventory catalogue

## Metadata
- **Module:** Inventory catalogue
- **Priority:** P1
- **Type:** web
- **Tags:** @TC-001
- **Traces:** login-page, login-api, login-rule, products-page, products-api, seed-fixtures, products-table
- **Depends On:** None
- **Produces:** None

## Application
- **URL:** {{ENV.BASE_URL}}
- **Credentials:** {{ENV.TEST_USERNAME}} / {{ENV.TEST_PASSWORD}}

## Steps
1. Given the synthetic inventory is reset <!-- FIXTURE: reset fixture precondition; not a UI action --> <!-- ORIGINAL -->
2. And I am signed out <!-- ORIGINAL -->
3. When I sign in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
4. VERIFY: I should see the product catalogue with Laptop, Monitor, and Keyboard <!-- ORIGINAL -->
5. SQL: verify the seeded product inventory <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
   QUERY:
   SELECT id, name, stock, price_pence FROM products ORDER BY id;
   EXPECTED:
   PRD-001 | Laptop | 10 | 50000
   PRD-002 | Monitor | 15 | 15000
   PRD-003 | Keyboard | 0 | 2500
   ```

## Detail Level: HIGH-LEVEL (Explorer will discover specifics)
The approved Gherkin defines the flow and assertions. The Explorer will discover UI navigation, selectors, and timing; no selectors or waits are assumed here.

## Notes for Explorer
- This output contains only the approved @TC-001 scenario.
- Treat the reset as the fixture precondition, not a browser action.
- Execute the SQL step as a read-only assertion during the test run; it is deferred here and has not been executed during enrichment.
