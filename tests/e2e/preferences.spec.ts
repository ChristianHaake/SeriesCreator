import { expect, test } from '@playwright/test';

// Issue #55 asks for reduced motion and 200 % browser zoom to be checked.
// Reduced motion is verifiable exactly: the stylesheet has to switch the
// transitions off when the system asks for it. Browser zoom cannot be
// automated verbatim, so the zoom check uses the DevTools model of a zoomed
// page — half the CSS viewport at twice the device pixel ratio — and asserts
// the layout contract only. The manual zoom walkthrough on a real device
// stays an operator gate and is not claimed here.

test.describe('reduced motion', () => {
  test('switches transitions off when the system prefers reduced motion', async ({ page }) => {
    await page.goto('/en');

    const transition = () =>
      page.evaluate(() => {
        const toggle = document.querySelector<HTMLElement>('.header-actions__toggle');
        return toggle ? getComputedStyle(toggle).transitionDuration : '';
      });

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    expect(await transition(), 'transition runs by default').not.toBe('0s');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await transition(), 'transition disabled for reduced motion').toBe('0s');

    // The app must stay usable without the transitions.
    await expect(page.getByRole('button', { name: 'Save project file' })).toBeVisible();
    await expect(page.getByRole('button', { name: '2. Episodes', exact: true })).toBeVisible();
  });
});

test.describe('200 % zoom layout proxy', () => {
  // DevTools models a 200 % zoom on a 1440 x 900 screen as a 720 x 450 CSS
  // viewport rendered at twice the device pixel ratio.
  test.use({ viewport: { width: 720, height: 450 }, deviceScaleFactor: 2 });

  test('keeps the shell inside the zoomed viewport', async ({ page }) => {
    await page.goto('/en');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'no horizontal page overflow at 200 % zoom').toBeLessThanOrEqual(1);

    await expect(page.locator('.language-switcher')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save project file' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible();

    const targets = await page
      .locator('.language-switcher, .app-footer a, .app-header__controls button:visible')
      .evaluateAll((elements) =>
        elements.map((element) => ({
          label: element.getAttribute('aria-label') || element.textContent,
          width: element.getBoundingClientRect().width,
          height: element.getBoundingClientRect().height,
        })),
      );
    expect(
      targets.filter((target) => target.height < 44 || target.width < 44),
      'touch targets at 200 % zoom',
    ).toEqual([]);

    // Editor and preview stay switchable in the zoomed layout.
    await page.getByRole('button', { name: 'Preview', exact: true }).click();
    await expect(page.locator('.preview-main')).toBeVisible();
    await page.getByRole('button', { name: 'Editor', exact: true }).click();
    await expect(page.locator('.preview-main')).toBeHidden();

    await expect(page.locator('.app-footer').getByRole('link', { name: 'More apps', exact: true })).toBeVisible();
  });
});
