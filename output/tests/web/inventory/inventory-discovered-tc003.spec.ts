import {test, expect} from '@playwright/test';
import {assertSql, queryDatabase, resetInventory} from '../../../core/database';
import {LoginPage} from '../../../pages/inventory/LoginPage';
import {ProductsPage} from '../../../pages/inventory/ProductsPage';

const traceIds = [
	'products-page',
	'catalogue-flow',
	'products-api',
	'product-search-rule',
	'seed-fixtures',
	'products-table',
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

test.describe('Inventory catalogue search', () => {
	test.beforeEach(() => resetInventory());

	test('Search the catalogue by a case-insensitive product-name fragment @TC-003', {tag: ['@TC-003']}, async ({page}) => {
		const loginPage = new LoginPage(page);
		const productsPage = new ProductsPage(page);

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
			console.log(`[${new Date().toISOString()}] Step 2 — And I am signed in with configured environment credentials`);
			await loginPage.openSignInPage(process.env.BASE_URL!);
			await loginPage.fillUsername(process.env.TEST_USERNAME!);
			await loginPage.fillPassword(process.env.TEST_PASSWORD!);
			await loginPage.clickSignIn();
			await productsPage.waitForCatalog();
		});

		await test.step('Step 3 — When I search products for "lap"', async () => {
			console.log(`[${new Date().toISOString()}] Step 3 — When I search products for "lap"`);
			await productsPage.searchProducts('lap');
		});

		await test.step('Step 4 — VERIFY: the catalogue should show Laptop and no other product', async () => {
			console.log(`[${new Date().toISOString()}] Step 4 — VERIFY: the catalogue should show Laptop and no other product`);
			await expect(productsPage.getProductNameCells()).toHaveText(['Laptop']);
		});

		await test.step('Step 5 — SQL: verify the matching fixture row and unchanged inventory', async () => {
			console.log(`[${new Date().toISOString()}] Step 5 — SQL: verify the matching fixture row and unchanged inventory`);
			const matchingSql = 'SELECT id, name, stock, price_pence FROM products WHERE instr(lower(name), lower(?)) > 0 OR instr(lower(id), lower(?)) > 0 ORDER BY id';
			await verifySql(test.info(), 'case-insensitive lap search matches Laptop', matchingSql, ['lap', 'lap'], [
				{id: 'PRD-001', name: 'Laptop', stock: 10, price_pence: 50000},
			]);
			const inventorySql = 'SELECT id, stock FROM products ORDER BY id';
			await verifySql(test.info(), 'search leaves inventory unchanged', inventorySql, [], [
				{id: 'PRD-001', stock: 10},
				{id: 'PRD-002', stock: 15},
				{id: 'PRD-003', stock: 0},
			]);
		});
	});
});
