import type {Locator, Page} from '@playwright/test';
import {BasePage} from '../../core/base-page';

export class ProductsPage extends BasePage {
	constructor(page: Page) {
		super(page, 'inventory/products-page.locators.json');
	}

	async waitForCatalog(): Promise<void> {
		await this.page.waitForURL(/\/products\/?$/);
		await this.page.locator(this.loc.get('productRows')).first().waitFor({state: 'visible'});
	}

	async openNewOrder(): Promise<void> {
		await this.page.locator(this.loc.get('newOrderLink')).click();
		await this.page.waitForURL(/\/orders\/new\/?$/);
	}

	async searchProducts(term: string): Promise<void> {
		await this.page.locator(this.loc.get('searchProductsInput')).fill(term);
		await this.page.locator(this.loc.get('searchButton')).click();
	}

	getProductNameCells(): Locator {
		return this.page.locator(this.loc.get('productNameCells'));
	}
}
