import { expect, test } from './fixtures';

test('landing opens on the demo threads and can play them', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Eight ideas went in. Where did they go?');
  const stage = page.getByRole('group', { name: 'Stage' });
  await expect(stage.getByRole('button', { name: 'Final' })).toHaveAttribute('aria-pressed', 'true');
  // Visible at both widths: the narrow and wide pictures share the name.
  await expect(page.getByRole('group', { name: 'Where each starting idea went' }).filter({ visible: true })).toHaveCount(1);

  await page.getByRole('button', { name: 'Play the session' }).click();
  await expect(stage.getByRole('button', { name: 'Independent' })).toHaveAttribute('aria-pressed', 'true');
  await expect(stage.getByRole('button', { name: 'Explored' })).toHaveAttribute('aria-pressed', 'true', { timeout: 5000 });
  await page.getByRole('button', { name: 'Stop', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Play the session' })).toBeVisible();
});

test('landing has one of each main link and no sideways scroll', async ({ page }) => {
  await page.goto('/');
  for (const name of ['Start a session', 'Open the full analysis']) {
    await expect(page.getByRole('link', { name })).toHaveCount(1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});
