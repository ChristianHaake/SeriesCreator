import { expect, type Page } from '@playwright/test';

/** Click a project action through the shared header menu. */
export async function clickHeaderAction(page: Page, name: string) {
  const toggle = page.locator('.header-actions__toggle');
  if (await toggle.isVisible()) {
    await toggle.click();
    await expect(page.locator('#header-actions-menu')).toBeVisible();
  }
  const navigationLink = page.locator('.header-actions__links').getByRole('link', { name, exact: true });
  if (await navigationLink.count()) {
    await navigationLink.click();
  } else {
    await page.getByRole('button', { name, exact: true }).click();
  }
}
