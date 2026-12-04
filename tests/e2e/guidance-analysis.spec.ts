import { DEMO, expect, test } from './fixtures';

test('own session with no themes: analysis says what to do next', async ({ page }) => {
  await page.goto('/app/new/');
  await page.getByLabel('Title', { exact: false }).first().fill('Guidance check');
  await page.getByLabel('Problem statement', { exact: false }).first().fill('How do we guide first-time users?');
  await page.getByRole('button', { name: 'Create session' }).click();

  await page.getByRole('button', { name: 'Add an idea' }).click();
  await page.getByLabel('Title', { exact: false }).first().fill('First idea');
  await page.getByLabel('Description', { exact: false }).first().fill('A single starting idea');
  await page.getByRole('button', { name: 'Add idea' }).click();

  await page.getByRole('button', { name: 'End independent thinking' }).click();
  await page.getByRole('button', { name: 'End it anyway' }).click();
  await page.getByRole('navigation', { name: 'Session' }).getByRole('link', { name: 'Analysis' }).click();

  const next = page.getByRole('region', { name: 'Next step' });
  await expect(next.getByRole('link', { name: 'Group ideas in the workspace' })).toBeVisible();
  await expect(page.getByText('Nothing to compare yet')).toBeVisible();
  await expect(page.getByText('Every starting idea is still represented')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Reset demo' })).toHaveCount(0);
});

test('demo analysis shows the reading guide', async ({ page }) => {
  await page.goto(`${DEMO}/analysis/`);
  await expect(page.getByText('How to read this')).toBeVisible();
});

test('analysis leads on to the interventions', async ({ page }) => {
  await page.goto(`${DEMO}/analysis/`);
  await page.getByRole('region', { name: 'Next step' }).getByRole('link', { name: 'Go to the interventions' }).click();
  await expect(page).toHaveURL(/\/interventions\/$/);
});
