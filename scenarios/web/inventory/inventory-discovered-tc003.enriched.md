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

## Detail Level: EXPLORER-VERIFIED
Steps verified during live Playwright CLI exploration on 2026-12-04. Search controls were captured from the accessibility snapshot and checked for uniqueness. The catalogue row result was inspected structurally. SQL was not executed.

## App Behavior: unknown
Sign-in navigated to /products and rendered the catalogue in the resulting page. Searching updated the catalogue in place without a URL change; only one route transition was observed, so the app-level classification is unknown.

## Steps

### SignInPage (/)
1. Given the synthetic inventory is reset <!-- FIXTURE: reset fixture precondition; not a UI action --> <!-- ORIGINAL -->
2. And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}" <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"SignInPage","key":"usernameInput","primary":"role=textbox[name='Username']","fallbacks":["input[name='username']","input[placeholder='Username']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"passwordInput","primary":"role=textbox[name='Password']","fallbacks":["input[name='password']","input[placeholder='Password']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"SignInPage","key":"signInButton","primary":"role=button[name='Sign in']","fallbacks":["button[type='submit']","text=Sign in"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Sign in","cssPath":null}} -->
   <!-- DISCOVERED: Successful sign-in navigates to /products and displays the product catalogue. -->
   <!-- LEDGER:END step=2 -->

### ProductsPage (/products)
3. When I search products for "lap" <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"searchProductsInput","primary":"role=textbox[name='Search products']","fallbacks":["input[placeholder='Name or product ID']","input[aria-label='Search products']"],"type":"input","fingerprint":{"tag":null,"id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"searchButton","primary":"role=button[name='Search']","fallbacks":["button:has-text('Search')","text=Search"],"type":"button","fingerprint":{"tag":"button","id":null,"testId":null,"text":"Search","cssPath":null}} -->
   <!-- DISCOVERED: Submitting a search filters the product table in place and retains the search term in its input. -->
   <!-- LEDGER:END step=3 -->
4. VERIFY: the catalogue should show Laptop and no other product <!-- ORIGINAL -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"productRows","primary":"tbody tr","fallbacks":["table tbody tr","tr"],"type":"structural","fingerprint":{"tag":"tr","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- ELEMENT: {"page":"ProductsPage","key":"productNameCells","primary":"tbody tr td:nth-child(2)","fallbacks":["table tbody tr td:nth-child(2)","tbody tr > td:nth-of-type(2)"],"type":"structural","fingerprint":{"tag":"td","id":null,"testId":null,"text":null,"cssPath":null}} -->
   <!-- DISCOVERED: Search results are presented in a standard HTML table with product names in the second column. -->
   <!-- LEDGER:END step=4 -->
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
