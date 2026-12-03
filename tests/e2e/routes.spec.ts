import { DEMO, expect, test } from './fixtures';

// Every route loads, shows a heading, fits the width and logs no errors.
const ROUTES = ['/', '/app/', '/app/new/', `${DEMO}/`, `${DEMO}/analysis/`, `${DEMO}/interventions/`, `${DEMO}/report/`];

for (const route of ROUTES) {
  test(`loads ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole('heading').first()).toBeVisible();
    await expect(page.getByText('Loading session…')).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow, 'horizontal overflow').toBe(false);
  });
}

test('unknown session id shows "Session not found"', async ({ page }) => {
  await page.goto('/app/session/local/report/?id=missing');
  await expect(page.getByRole('heading', { name: 'Session not found' })).toBeVisible();
});

test('unknown path shows the 404 page', async ({ page }) => {
  // The static server answers a missing file with 404, which the browser logs; that log is expected.
  page.removeAllListeners('console');
  const response = await page.goto('/no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading').first()).toBeVisible();
});
