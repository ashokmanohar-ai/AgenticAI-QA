Feature: Inventory Discovered
  Source-grounded scenarios from the retrieved Neo4j context. SQL blocks are read-only assertions.

  @TC-001
  Scenario: Sign in and view the seeded inventory catalogue
    Given the synthetic inventory is reset
    And I am signed out
    When I sign in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}"
    Then I should see the product catalogue with Laptop, Monitor, and Keyboard
    And SQL: verify the seeded product inventory
      """
      QUERY:
      SELECT id, name, stock, price_pence FROM products ORDER BY id;
      EXPECTED:
      PRD-001 | Laptop | 10 | 50000
      PRD-002 | Monitor | 15 | 15000
      PRD-003 | Keyboard | 0 | 2500
      """

  @TC-002
  Scenario: Reject invalid sign-in credentials without changing inventory
    Given the synthetic inventory is reset
    And I am signed out
    When I submit invalid sign-in credentials
    Then I should remain on the sign-in page and see an invalid-credentials message
    And SQL: verify sign-in rejection made no inventory or order changes
      """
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
      """

  @TC-003
  Scenario: Search the catalogue by a case-insensitive product-name fragment
    Given the synthetic inventory is reset
    And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}"
    When I search products for "lap"
    Then the catalogue should show Laptop and no other product
    And SQL: verify the matching fixture row and unchanged inventory
      """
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
      """

  @TC-004
  Scenario: Create a two-unit Laptop order and verify its persisted total and stock change
    Given the synthetic inventory is reset
    And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}"
    And SQL: record Laptop stock before ordering
      """
      QUERY:
      SELECT stock FROM products WHERE id = 'PRD-001';
      EXPECTED:
      10
      """
    When I create an order for 2 Laptop units
    Then the confirmation should show the actual order ID, quantity 2, total £1,000.00, and remaining stock 8
    And I capture the displayed order ID as ui_order_id
    And SQL: verify the order using the captured UI order ID and verify stock after ordering
      """
      BIND :ui_order_id FROM the order ID captured from the UI
      QUERY:
      SELECT id, product_id, quantity, total_pence FROM orders WHERE id = :ui_order_id;
      EXPECTED:
      :ui_order_id | PRD-001 | 2 | 100000
      ALSO QUERY:
      SELECT stock FROM products WHERE id = 'PRD-001';
      EXPECTED:
      8
      """

  @TC-005
  Scenario: Create an order for exactly all remaining Monitor stock
    Given the synthetic inventory is reset
    And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}"
    And SQL: record Monitor stock before ordering
      """
      QUERY:
      SELECT stock FROM products WHERE id = 'PRD-002';
      EXPECTED:
      15
      """
    When I create an order for 15 Monitor units
    Then the confirmation should show the actual order ID, quantity 15, total £2,250.00, and remaining stock 0
    And I capture the displayed order ID as ui_order_id
    And SQL: verify the boundary order by captured UI order ID and verify stock after ordering
      """
      BIND :ui_order_id FROM the order ID captured from the UI
      QUERY:
      SELECT id, product_id, quantity, total_pence FROM orders WHERE id = :ui_order_id;
      EXPECTED:
      :ui_order_id | PRD-002 | 15 | 225000
      ALSO QUERY:
      SELECT stock FROM products WHERE id = 'PRD-002';
      EXPECTED:
      0
      """

  @TC-006
  Scenario: Reject an order for an out-of-stock Keyboard without writes
    Given the synthetic inventory is reset
    And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}"
    When I attempt to create an order for 1 Keyboard unit
    Then I should see an insufficient-inventory error and no order confirmation
    And SQL: verify out-of-stock rejection leaves stock unchanged and creates no order
      """
      QUERY:
      SELECT stock FROM products WHERE id = 'PRD-003';
      EXPECTED:
      0
      ALSO QUERY:
      SELECT COUNT(*) AS order_count FROM orders;
      EXPECTED:
      0
      """

  @TC-007
  Scenario: Reject a Laptop order exceeding available stock without writes
    Given the synthetic inventory is reset
    And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}"
    When I attempt to create an order for 11 Laptop units
    Then I should see an insufficient-inventory error and no order confirmation
    And SQL: verify over-stock rejection leaves the original stock and creates no order
      """
      QUERY:
      SELECT stock FROM products WHERE id = 'PRD-001';
      EXPECTED:
      10
      ALSO QUERY:
      SELECT COUNT(*) AS order_count FROM orders;
      EXPECTED:
      0
      """

  @TC-008
  Scenario: Reject a zero-quantity order without writes
    Given the synthetic inventory is reset
    And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}"
    When I attempt to create an order for 0 Laptop units
    Then I should see a positive-integer quantity validation message and no order confirmation
    And SQL: verify invalid quantity leaves stock unchanged and creates no order
      """
      QUERY:
      SELECT stock FROM products WHERE id = 'PRD-001';
      EXPECTED:
      10
      ALSO QUERY:
      SELECT COUNT(*) AS order_count FROM orders;
      EXPECTED:
      0
      """
