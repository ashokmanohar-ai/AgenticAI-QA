import {test, expect} from '@playwright/test';
import {assertSql, queryDatabase, resetInventory} from '../../../core/database';
import {LoginPage} from '../../../pages/inventory/LoginPage';
import {ProductsPage} from '../../../pages/inventory/ProductsPage';

const traceIds = [
	'login-page',
	'login-api',
	'login-rule',
	'products-page',
	'products-api',
	'seed-fixtures',
	'products-table',
];

test.describe('Inventory catalogue', () => {
	test.beforeEach(() => resetInventory());

	test('Sign in and view the seeded inventory catalogue @TC-001', {tag: ['@TC-001']}, async ({page}) => {
		const loginPage = new LoginPage(page);
		const productsPage = new ProductsPage(page);

		for (const traceId of traceIds) {
			test.info().annotations.push({type: 'trace', description: traceId});
		}

		await test.step('Step 1 — Given the synthetic inventory is reset', async () => {
			console.log(`[${new Date().toISOString()}] Step 1 — Given the synthetic inventory is reset`);
			// The approved bundled-database reset runs in beforeEach for this test.
		});

		await test.step('Step 2 — And I am signed out', async () => {
			console.log(`[${new Date().toISOString()}] Step 2 — And I am signed out`);
			await loginPage.openSignInPage(process.env.BASE_URL!);
		});

		await test.step('Step 3 — When I sign in with username "{{ENV.TEST_USERNAME}}" and password "{{ENV.TEST_PASSWORD}}"', async () => {
			console.log(`[${new Date().toISOString()}] Step 3 — When I sign in with configured environment credentials`);
			await loginPage.fillUsername(process.env.TEST_USERNAME!);
			await loginPage.fillPassword(process.env.TEST_PASSWORD!);
			await loginPage.clickSignIn();
			await productsPage.waitForCatalog();
		});

		await test.step('Step 4 — VERIFY: I should see the product catalogue with Laptop, Monitor, and Keyboard', async () => {
			console.log(`[${new Date().toISOString()}] Step 4 — VERIFY: I should see the product catalogue with Laptop, Monitor, and Keyboard`);
			await expect(productsPage.getProductNameCells()).toHaveText(['Laptop', 'Monitor', 'Keyboard']);
		});

		await test.step('Step 5 — SQL: verify the seeded product inventory', async () => {
			console.log(`[${new Date().toISOString()}] Step 5 — SQL: verify the seeded product inventory`);
			const sql = 'SELECT id, name, stock, price_pence FROM products ORDER BY id';
			const expectedRows = [
				{id: 'PRD-001', name: 'Laptop', stock: 10, price_pence: 50000},
				{id: 'PRD-002', name: 'Monitor', stock: 15, price_pence: 15000},
				{id: 'PRD-003', name: 'Keyboard', stock: 0, price_pence: 2500},
			];
			const observedRows = queryDatabase(sql);
			await test.info().attach('SQL queryDatabase result — seeded product inventory', {
				body: JSON.stringify({sql, actual: observedRows}, null, 2),
				contentType: 'application/json',
			});
			await assertSql(test.info(), 'seeded product inventory', sql, [], expectedRows);
		});
	});
});
