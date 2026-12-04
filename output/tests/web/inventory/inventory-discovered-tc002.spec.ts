import {test, expect} from '@playwright/test';
import {assertSql, queryDatabase, resetInventory} from '../../../core/database';
import {LoginPage} from '../../../pages/inventory/LoginPage';

const traceIds = [
	'login-page',
	'login-api',
	'login-rule',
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

test.describe('Inventory sign-in', () => {
	test.beforeEach(() => resetInventory());

	test('Reject invalid sign-in credentials without changing inventory @TC-002', {tag: ['@TC-002']}, async ({page}) => {
		const loginPage = new LoginPage(page);
		const invalidSuffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
		const invalidUsername = `invalid-${invalidSuffix}@example.invalid`;
		const invalidPassword = `invalid-${invalidSuffix}`;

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

		await test.step('Step 2 — And I am signed out', async () => {
			console.log(`[${new Date().toISOString()}] Step 2 — And I am signed out`);
			await loginPage.openSignInPage(process.env.BASE_URL!);
		});

		await test.step('Step 3 — When I submit invalid sign-in credentials', async () => {
			console.log(`[${new Date().toISOString()}] Step 3 — When I submit invalid sign-in credentials`);
			await loginPage.fillUsername(invalidUsername);
			await loginPage.fillPassword(invalidPassword);
			await loginPage.clickSignIn();
		});

		await test.step('Step 4 — VERIFY: I should remain on the sign-in page and see an invalid-credentials message', async () => {
			console.log(`[${new Date().toISOString()}] Step 4 — VERIFY: I should remain on the sign-in page and see an invalid-credentials message`);
			await expect(page).toHaveURL(/\/$/);
			await expect(loginPage.getInvalidCredentialsAlert()).toContainText('Invalid credentials');
		});

		await test.step('Step 5 — SQL: verify sign-in rejection made no inventory or order changes', async () => {
			console.log(`[${new Date().toISOString()}] Step 5 — SQL: verify sign-in rejection made no inventory or order changes`);
			const inventorySql = 'SELECT id, stock FROM products ORDER BY id';
			await verifySql(test.info(), 'sign-in rejection leaves inventory unchanged', inventorySql, [], [
				{id: 'PRD-001', stock: 10},
				{id: 'PRD-002', stock: 15},
				{id: 'PRD-003', stock: 0},
			]);
			const orderCountSql = 'SELECT COUNT(*) AS order_count FROM orders';
			await verifySql(test.info(), 'sign-in rejection creates no orders', orderCountSql, [], [{order_count: 0}]);
		});
	});
});
