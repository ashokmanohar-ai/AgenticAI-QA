import {test, expect} from '@playwright/test';
import {assertSql, queryDatabase, resetInventory} from '../../../core/database';
import {CreateOrderPage} from '../../../pages/inventory/CreateOrderPage';
import {LoginPage} from '../../../pages/inventory/LoginPage';
import {ProductsPage} from '../../../pages/inventory/ProductsPage';

const traceIds = [
	'create-order-page',
	'order-flow',
	'order-create-api',
	'order-input-validation',
	'seed-fixtures',
	'products-table',
	'orders-table',
];

async function verifySql(
	testInfo: Parameters<typeof assertSql>[0],
	label: string,
	sql: string,
	params: Parameters<typeof assertSql>[3],
	expectedRows: Parameters<typeof assertSql>[4],
): Promise<void> {
	const actual = queryDatabase(sql, ...params);
	await testInfo.attach(`SQL observation — ${label}`, {
		body: JSON.stringify({sql, params, expected: expectedRows, actual}, null, 2),
		contentType: 'application/json',
	});
	await assertSql(testInfo, label, sql, params, expectedRows);
}

test.describe('Inventory orders', () => {
	test.beforeEach(() => resetInventory());

	test('Reject a zero-quantity order without writes @TC-008', {tag: ['@TC-008']}, async ({page}) => {
		const loginPage = new LoginPage(page);
		const productsPage = new ProductsPage(page);
		const createOrderPage = new CreateOrderPage(page);

		for (const traceId of traceIds) {
			test.info().annotations.push({type: 'trace', description: traceId});
		}
		test.info().annotations.push({type: 'graph-scope', description: 'inventory-assessment:b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0:7fba186e1dcb9ce1998e0896828a3ef1ff0bad9da895fe9f9e0fc7251146a8b1'});
		test.info().annotations.push({type: 'context-revision', description: 'b8edbcbccf069b2d2ff6e2b78901ce5055d6c8f79efb9ec2c3a7c8fd535f6ad0'});
		test.info().annotations.push({type: 'graph-hash', description: '7fba186e1dcb9ce1998e0896828a3ef1ff0bad9da895fe9f9e0fc7251146a8b1'});

		await test.step('Step 1 — Given the synthetic inventory is reset', async () => {
			console.log(`[${new Date().toISOString()}] Step 1 — Given the synthetic inventory is reset`);
			// The approved bundled-database reset runs in beforeEach for this test.
		});

		await test.step('Step 2 — And I am signed in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}"', async () => {
			console.log(`[${new Date().toISOString()}] Step 2 — And I am signing in with configured environment credentials`);
			await loginPage.openSignInPage(process.env.BASE_URL!);
			await loginPage.fillUsername(process.env.TEST_USERNAME!);
			await loginPage.fillPassword(process.env.TEST_PASSWORD!);
			await loginPage.clickSignIn();
			await productsPage.waitForCatalog();
		});

		await test.step('Step 3 — When I attempt to create an order for 0 Laptop units', async () => {
			console.log(`[${new Date().toISOString()}] Step 3 — When I attempt to create an order for 0 Laptop units`);
			await productsPage.openNewOrder();
			await createOrderPage.setQuantity('0');
			await createOrderPage.placeOrder();
		});

		await test.step('Step 4 — VERIFY: I should see a positive-integer quantity validation message and no order confirmation', async () => {
			console.log(`[${new Date().toISOString()}] Step 4 — VERIFY: I should see a positive-integer quantity validation message and no order confirmation`);
			await expect(createOrderPage.getPositiveQuantityAlert()).toContainText('Quantity must be a positive integer');
			await expect(createOrderPage.getCreateOrderHeading()).toBeVisible();
		});

		await test.step('Step 5 — SQL: verify invalid quantity leaves stock unchanged and creates no order', async () => {
			console.log(`[${new Date().toISOString()}] Step 5 — SQL: verify invalid quantity leaves stock unchanged and creates no order`);
			const stockSql = 'SELECT stock FROM products WHERE id = ?';
			await verifySql(test.info(), 'zero-quantity Laptop stock unchanged', stockSql, ['PRD-001'], [{stock: 10}]);
			const orderCountSql = 'SELECT COUNT(*) AS order_count FROM orders';
			await verifySql(test.info(), 'zero-quantity order creates no orders', orderCountSql, [], [{order_count: 0}]);
		});
	});
});
