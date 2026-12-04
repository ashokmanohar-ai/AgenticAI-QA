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
	'order-input-validation',
	'order-product-exists-rule',
	'order-stock-rule',
	'order-total-rule',
	'seed-fixtures',
	'products-table',
	'orders-table',
];

test.describe('Inventory orders', () => {
	test.beforeEach(() => resetInventory());

	test('Create a two-unit Laptop order and verify its persisted total and stock change @TC-004', {tag: ['@TC-004']}, async ({page}) => {
		const loginPage = new LoginPage(page);
		const productsPage = new ProductsPage(page);
		const createOrderPage = new CreateOrderPage(page);
		const confirmationPage = new OrderConfirmationPage(page);
		let ui_order_id: string;

		for (const traceId of traceIds) {
			test.info().annotations.push({type: 'trace', description: traceId});
		}

		await test.step('Step 1 — Given the synthetic inventory is reset', async () => {
			console.log(`[${new Date().toISOString()}] Step 1 — Given the synthetic inventory is reset`);
			// The approved bundled-database reset runs in beforeEach for this test.
		});

		await test.step('Step 2 — And I am signed in with configured environment credentials', async () => {
			console.log(`[${new Date().toISOString()}] Step 2 — And I am signing in with configured environment credentials`);
			await loginPage.openSignInPage(process.env.BASE_URL!);
			await loginPage.fillUsername(process.env.TEST_USERNAME!);
			await loginPage.fillPassword(process.env.TEST_PASSWORD!);
			await loginPage.clickSignIn();
			await productsPage.waitForCatalog();
		});

		await test.step('Step 3 — SQL: record Laptop stock before ordering', async () => {
			console.log(`[${new Date().toISOString()}] Step 3 — SQL: record Laptop stock before ordering`);
			const sql = 'SELECT stock FROM products WHERE id = ?';
			const params = ['PRD-001'];
			const actual = queryDatabase(sql, ...params);
			await test.info().attach('SQL observation — Laptop stock before ordering', {
				body: JSON.stringify({sql, params, actual}, null, 2),
				contentType: 'application/json',
			});
			await assertSql(
				test.info(),
				'Laptop stock before ordering',
				sql,
				params,
				[{stock: 10}],
			);
		});

		await test.step('Step 4 — When I create an order for 2 Laptop units', async () => {
			console.log(`[${new Date().toISOString()}] Step 4 — When I create an order for 2 Laptop units`);
			await productsPage.openNewOrder();
			await createOrderPage.setQuantity('2');
			await createOrderPage.placeOrder();
			await confirmationPage.waitForConfirmation();
		});

		await test.step('Step 5 — VERIFY: the confirmation should show the actual order ID, quantity 2, total £1,000.00, and remaining stock 8', async () => {
			console.log(`[${new Date().toISOString()}] Step 5 — VERIFY: confirmation order ID, quantity 2, total £1,000.00, and remaining stock 8`);
			await expect(confirmationPage.getOrderIdLocator()).toHaveText(/^\d+$/);
			await expect(confirmationPage.getProductLocator()).toHaveText('Laptop (PRD-001)');
			await expect(confirmationPage.getQuantityLocator()).toHaveText('2');
			await expect(confirmationPage.getTotalLocator()).toHaveText('£1,000.00');
			await expect(confirmationPage.getRemainingStockLocator()).toHaveText('8');
		});

		await test.step('Step 6 — CAPTURE: the displayed order ID as {{ui_order_id}}', async () => {
			console.log(`[${new Date().toISOString()}] Step 6 — CAPTURE: the displayed order ID`);
			ui_order_id = await confirmationPage.getOrderId();
		});

		await test.step('Step 7 — SQL: verify the order using the captured UI order ID and verify stock after ordering', async () => {
			console.log(`[${new Date().toISOString()}] Step 7 — SQL: verify the order using the captured UI order ID and verify stock after ordering`);
			const orderSql = 'SELECT id, product_id, quantity, total_pence FROM orders WHERE id = ?';
			const orderParams = [Number(ui_order_id)];
			const actualOrder = queryDatabase(orderSql, ...orderParams);
			await test.info().attach('SQL observation — persisted order', {
				body: JSON.stringify({sql: orderSql, params: orderParams, actual: actualOrder}, null, 2),
				contentType: 'application/json',
			});
			await assertSql(
				test.info(),
				'order persisted from captured UI order ID',
				orderSql,
				orderParams,
				[{id: Number(ui_order_id), product_id: 'PRD-001', quantity: 2, total_pence: 100000}],
			);
			const stockSql = 'SELECT stock FROM products WHERE id = ?';
			const stockParams = ['PRD-001'];
			const actualStock = queryDatabase(stockSql, ...stockParams);
			await test.info().attach('SQL observation — Laptop stock after ordering', {
				body: JSON.stringify({sql: stockSql, params: stockParams, actual: actualStock}, null, 2),
				contentType: 'application/json',
			});
			await assertSql(
				test.info(),
				'Laptop stock after ordering',
				stockSql,
				stockParams,
				[{stock: 8}],
			);
		});
	});
});
