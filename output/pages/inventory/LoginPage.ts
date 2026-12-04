import type {Page} from '@playwright/test';
import {BasePage} from '../../core/base-page';

export class LoginPage extends BasePage {
	constructor(page: Page) {
		super(page, 'inventory/login-page.locators.json');
	}

	async openSignInPage(url: string): Promise<void> {
		await this.goto(url);
	}

	async fillUsername(username: string): Promise<void> {
		await this.page.locator(this.loc.get('usernameInput')).fill(username);
	}

	async fillPassword(password: string): Promise<void> {
		await this.page.locator(this.loc.get('passwordInput')).fill(password);
	}

	async clickSignIn(): Promise<void> {
		await this.page.locator(this.loc.get('signInButton')).click();
	}

	getInvalidCredentialsAlert() {
		return this.page.locator(this.loc.get('invalidCredentialsAlert'));
	}
}
