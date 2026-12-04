import type {Locator, Page} from '@playwright/test';
import {BasePage} from '../../core/base-page';

export class CreateOrderPage extends BasePage {
	constructor(page: Page) {
		super(page, 'inventory/create-order-page.locators.json');
	}

	async selectProductByLabel(productName: string): Promise<void> {
		await this.page.locator(this.loc.get('productSelect')).selectOption({label: productName});
	}

	async setQuantity(quantity: string): Promise<void> {
		await this.page.locator(this.loc.get('quantityInput')).fill(quantity);
	}

	async placeOrder(): Promise<void> {
		await this.page.locator(this.loc.get('placeOrderButton')).click();
	}

	getInsufficientInventoryAlert(): Locator {
		return this.page.locator(this.loc.get('insufficientInventoryAlert'));
	}

	getCreateOrderHeading(): Locator {
		return this.page.locator(this.loc.get('createOrderHeading'));
	}

	getPositiveQuantityAlert(): Locator {
		return this.page.locator(this.loc.get('positiveQuantityAlert'));
	}
}
