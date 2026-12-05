import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

async function fillAndCreate(page: Page, title: string) {
  await page.getByLabel('Title').fill(title);
  await page.getByLabel('Problem statement').fill('How do two tabs share one browser?');
  await page.getByRole('button', { name: 'Create session' }).click();
  await expect(page).toHaveURL(/\/app\/session\/local\/\?id=s-/);
}

test('a session made in one tab survives the other tab saving', async ({ context, page }) => {
  const other = await context.newPage();
  // Both tabs are open on the form before either makes a session; neither reloads after.
  await page.goto('/app/new/');
  await other.goto('/app/new/');
  await expect(other.getByRole('button', { name: 'Create session' })).toBeEnabled();
  await fillAndCreate(page, 'Tab A session');
  await fillAndCreate(other, 'Tab B session');
  const saved = await page.evaluate(() => localStorage.getItem('divergeos') ?? '');
  expect(saved).toContain('Tab A session');
  expect(saved).toContain('Tab B session');
});
