import type {Locator, Page} from '@playwright/test';
import {BasePage} from '../../core/base-page';

export class OrderConfirmationPage extends BasePage {
	constructor(page: Page) {
		super(page, 'inventory/order-confirmation-page.locators.json');
	}

	async waitForConfirmation(): Promise<void> {
		await this.waitForReady('orderIdValue');
	}

	async getOrderId(): Promise<string> {
		return (await this.page.locator(this.loc.get('capturedOrderId')).innerText()).trim();
	}

	getOrderIdLocator(): Locator {
		return this.page.locator(this.loc.get('orderIdValue'));
	}

	getProductLocator(): Locator {
		return this.page.locator(this.loc.get('orderProductValue'));
	}

	getQuantityLocator(): Locator {
		return this.page.locator(this.loc.get('orderQuantityValue'));
	}

	getTotalLocator(): Locator {
		return this.page.locator(this.loc.get('orderTotalValue'));
	}

	getRemainingStockLocator(): Locator {
		return this.page.locator(this.loc.get('remainingStockValue'));
	}
}
