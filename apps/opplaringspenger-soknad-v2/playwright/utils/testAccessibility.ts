import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const testAccessibility = async (page: Page) => {
    const result = await new AxeBuilder({ page }).analyze();
    await expect(result.violations).toEqual([]);
};
