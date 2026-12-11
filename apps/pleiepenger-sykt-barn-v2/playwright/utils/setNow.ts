import { Page } from '@playwright/test';

const testDateAfterJune = new Date('2026-07-01T12:00:00Z');

export const setNow = async (page: Page, date: Date = testDateAfterJune) => {
    await page.clock.setFixedTime(date);
};
