import {test, expect} from '@playwright/test';
import {assertSql, queryDatabase, resetInventory} from '../../../core/database';
import {CreateOrderPage} from '../../../pages/inventory/CreateOrderPage';
import {LoginPage} from '../../../pages/inventory/LoginPage';
import {OrderConfirmationPage} from '../../../pages/inventory/OrderConfirmationPage';
import {ProductsPage} from '../../../pages/inventory/ProductsPage';

const traceIds = [
	'create-order-page',
	'order-flow',
	'order-create-api',
	'order-stock-rule',
	'order-total-rule',
	'schema-invariants',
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

	test('Create an order for exactly all remaining Monitor stock @TC-005', {tag: ['@TC-005']}, async ({page}) => {
		const loginPage = new LoginPage(page);
		const productsPage = new ProductsPage(page);
		const createOrderPage = new CreateOrderPage(page);
		const confirmationPage = new OrderConfirmationPage(page);
		let ui_order_id: string;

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

		await test.step('Step 3 — SQL: record Monitor stock before ordering', async () => {
			console.log(`[${new Date().toISOString()}] Step 3 — SQL: record Monitor stock before ordering`);
			const sql = 'SELECT stock FROM products WHERE id = ?';
			await verifySql(test.info(), 'Monitor stock before ordering', sql, ['PRD-002'], [{stock: 15}]);
		});

		await test.step('Step 4 — When I create an order for 15 Monitor units', async () => {
			console.log(`[${new Date().toISOString()}] Step 4 — When I create an order for 15 Monitor units`);
			await productsPage.openNewOrder();
			await createOrderPage.selectProductByLabel('Monitor');
			await createOrderPage.setQuantity('15');
			await createOrderPage.placeOrder();
			await confirmationPage.waitForConfirmation();
		});

		await test.step('Step 5 — VERIFY: the confirmation should show the actual order ID, quantity 15, total £2,250.00, and remaining stock 0', async () => {
			console.log(`[${new Date().toISOString()}] Step 5 — VERIFY: the confirmation should show the actual order ID, quantity 15, total £2,250.00, and remaining stock 0`);
			await expect(confirmationPage.getOrderIdLocator()).toHaveText(/^\d+$/);
			await expect(confirmationPage.getQuantityLocator()).toHaveText('15');
			await expect(confirmationPage.getTotalLocator()).toHaveText('£2,250.00');
			await expect(confirmationPage.getRemainingStockLocator()).toHaveText('0');
		});

		await test.step('Step 6 — CAPTURE: the displayed order ID as {{ui_order_id}}', async () => {
			console.log(`[${new Date().toISOString()}] Step 6 — CAPTURE: the displayed order ID as {{ui_order_id}}`);
			ui_order_id = await confirmationPage.getOrderId();
		});

		await test.step('Step 7 — SQL: verify the boundary order by captured UI order ID and verify stock after ordering', async () => {
			console.log(`[${new Date().toISOString()}] Step 7 — SQL: verify the boundary order by captured UI order ID and verify stock after ordering`);
			const capturedOrderId = Number(ui_order_id);
			const orderSql = 'SELECT id, product_id, quantity, total_pence FROM orders WHERE id = ?';
			await verifySql(test.info(), 'Monitor boundary order persisted from captured UI order ID', orderSql, [capturedOrderId], [
				{id: capturedOrderId, product_id: 'PRD-002', quantity: 15, total_pence: 225000},
			]);
			const stockSql = 'SELECT stock FROM products WHERE id = ?';
			await verifySql(test.info(), 'Monitor stock after ordering', stockSql, ['PRD-002'], [{stock: 0}]);
		});
	});
});
