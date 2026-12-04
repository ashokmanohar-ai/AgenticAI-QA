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

## Detail Level: EXPLORER-VERIFIED
Steps verified during live Playwright CLI exploration on 2026-12-04. Element data was captured from the accessibility snapshot, with a live DOM count check for the alert. The reset fixture and deferred SQL assertion were preserved.

## App Behavior: unknown
Only the initial page load was observed; the rejected sign-in updated the current page in place without changing the route. No multi-route rendering classification was possible.

## Steps

### SignInPage (/)
1. Given the synthetic inventory is reset <!-- FIXTURE: reset fixture precondition; not a UI action --> <!-- ORIGINAL -->
2. And I am signed out <!-- ORIGINAL -->
   <!-- DISCOVERED: The application opened directly to the sign-in page in a fresh browser session. -->
   <!-- LEDGER:END step=2 -->
3. When I submit invalid sign-in credentials <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["input[name='username']","input[placeholder='Username']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["input[name='password']","input[placeholder='Password']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["button[type='submit']","text=Sign in"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- DISCOVERED: Submitting invalid credentials keeps the route unchanged and renders an inline alert in the sign-in form. -->
   <!-- LEDGER:END step=3 -->
4. VERIFY: I should remain on the sign-in page and see an invalid-credentials message <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"invalidCredentialsAlert","primary":"[role=alert]","fallbacks":["text=Invalid credentials","role=alert"],"type":"text","fingerprint":{"tag":null,"id":null,"testId":null,"text":"Invalid credentials","cssPath":null}} -->
   <!-- LEDGER:END step=4 -->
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
