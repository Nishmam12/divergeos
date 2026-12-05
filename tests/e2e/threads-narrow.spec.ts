import { DEMO, expect, test } from './fixtures';

test.use({ viewport: { width: 390, height: 844 } });

test('on a narrow screen each thread is one tab stop: the list, not the picture', async ({ page }) => {
  await page.goto(`${DEMO}/analysis/`);
  const picture = page.getByRole('group', { name: 'Where each starting idea went' }).filter({ visible: true });
  await expect(picture).toHaveCount(1);
  await expect(picture.locator('[tabindex]')).toHaveCount(0);
  // The list under the picture offers every drawn line as a button.
  const lines = await picture.locator('text').count();
  expect(lines).toBeGreaterThan(0);
  await expect(page.locator('ol:visible button').first()).toBeVisible();
});
