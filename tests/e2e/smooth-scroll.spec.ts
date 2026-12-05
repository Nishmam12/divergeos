import type { Page } from '@playwright/test';
import { DEMO, expect, test } from './fixtures';

const smooth = (page: Page) => page.evaluate(() => document.documentElement.classList.contains('lenis'));
const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

/** How far the top of an element sits below the top of the window. */
const topOf = (page: Page, selector: string) =>
  page.evaluate((s) => Math.round(document.querySelector(s)!.getBoundingClientRect().top), selector);

test('the mouse wheel glides instead of jumping', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => smooth(page)).toBe(true);
  await page.mouse.move(200, 300);
  await page.mouse.wheel(0, 600);
  // Part-way there first, then the full distance.
  await expect.poll(() => scrollY(page), { intervals: [20] }).toBeGreaterThan(0);
  expect(await scrollY(page)).toBeLessThan(600);
  await expect.poll(() => scrollY(page)).toBeGreaterThanOrEqual(598);
});

test('a section link glides and stops below the top offset', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => smooth(page)).toBe(true);
  // Read the position in the same task as the click: a jump would already be at the section.
  const atOnce = await page.locator('a[href="#method"]').first().evaluate((a: HTMLAnchorElement) => {
    a.click();
    return window.scrollY;
  });
  expect(atOnce).toBe(0);
  await expect.poll(() => topOf(page, '#method')).toBe(64);
  expect(new URL(page.url()).hash).toBe('#method');
});

test('a tall dialog scrolls its own content', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 420 });
  await page.goto(`${DEMO}/`);
  await expect.poll(() => smooth(page)).toBe(true);
  await page.getByRole('button', { name: 'Add an idea' }).click();
  const dialog = page.getByRole('dialog');
  const box = (await dialog.boundingBox())!;
  const before = await scrollY(page);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 100);
  await expect.poll(() => dialog.evaluate((d) => d.scrollTop)).toBeGreaterThan(0);
  expect(await scrollY(page)).toBe(before);
});

test('reduced motion keeps ordinary scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(await smooth(page)).toBe(false);
});
