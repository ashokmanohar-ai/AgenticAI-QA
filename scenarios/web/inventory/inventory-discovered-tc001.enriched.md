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

## Superseded Partial Attempt (2026-12-04T20:09:22Z)
The first attempt stopped before browser interaction because the port-3000 listener could not then be tied to this workspace. No request, UI behavior, or selector was claimed in that attempt; the bundled lab database was reset before and after it. This attempt is retained for audit and superseded by the verified pass recorded below.

## Detail Level: EXPLORER-VERIFIED
Steps verified during live Playwright CLI exploration on 2026-12-04. Element data came from the accessibility snapshot, with a DOM probe for the table's structural selectors. ORIGINAL/EXPANDED/DISCOVERED tags preserve provenance.

## App Behavior: unknown
Only one route transition was observed: sign-in led to /products, where the table landmark was present in the first post-click snapshot. The app-level rendering class remains unknown because there was only one transition and no pre-action navigation marker; wait for the products route and table landmark rather than network-idle.

## Steps

1. Given the synthetic inventory is reset <!-- FIXTURE: reset fixture precondition; not a UI action --> <!-- ORIGINAL -->
   <!-- DISCOVERED: The bundled database reset utility completed before the run; reset is a fixture precondition, not a browser action. -->

### LoginPage (/)

2. And I am signed out <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"LoginPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["input[name='username']","input[placeholder='Username']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- LEDGER:END step=2 -->
3. When I sign in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"LoginPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["input[name='username']","input[placeholder='Username']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"LoginPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["input[name='password']","input[placeholder='Password']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"LoginPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["button[type='submit']","text=Sign in"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- LEDGER:END step=3 -->
   <!-- DISCOVERED: Sign-in routes to /products; the catalogue landmark is present in the first post-click snapshot. Pacing: wait for the products route and table landmark; network-idle was unnecessary. -->

### ProductsPage (/products)

4. VERIFY: I should see the product catalogue with Laptop, Monitor, and Keyboard <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"productRows","primary":"tbody tr","fallbacks":["table tbody tr","tr"],"type":"structural","fingerprint":{"tag":"tr","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"productNameCells","primary":"tbody tr td:nth-child(2)","fallbacks":["table tbody tr td:nth-child(2)","tbody tr > td:nth-of-type(2)"],"type":"structural","fingerprint":{"tag":"td","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- LEDGER:END step=4 -->
   <!-- DISCOVERED: The catalogue is a standard HTML table; product names occupy the second cell in each body row. The three scenario-specified names were present in that column. -->
5. SQL: verify the seeded product inventory <!-- ORIGINAL --> <!-- SQL: deferred to execution -->
   ```sql
   QUERY:
   SELECT id, name, stock, price_pence FROM products ORDER BY id;
   EXPECTED:
   PRD-001 | Laptop | 10 | 50000
   PRD-002 | Monitor | 15 | 15000
   PRD-003 | Keyboard | 0 | 2500
   ```
