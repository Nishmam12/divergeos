import { expect, test } from './fixtures';

test('a new session tells the user to group ideas into themes', async ({ page }) => {
  await page.goto('/app/new/');
  await page.getByLabel('Title').fill('Guidance check');
  await page.getByLabel('Problem statement').fill('How do we help first-time users find the next step?');
  await page.getByRole('button', { name: 'Create session' }).click();

  await page.getByRole('button', { name: 'Add an idea' }).click();
  const add = page.getByRole('dialog', { name: 'Add an idea' });
  await add.getByLabel('Title').fill('Checklist on first visit');
  await add.getByLabel('Description').fill('Show a short checklist the first time someone opens a session.');
  await add.getByRole('button', { name: 'Add idea' }).click();

  await page.getByRole('button', { name: 'End independent thinking' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'End it anyway' }).click();

  const next = page.getByRole('region', { name: 'Next step' });
  await expect(next).toContainText('Group ideas into themes');
  await next.getByRole('button', { name: 'Create a theme' }).click();
  await expect(page.getByRole('dialog', { name: 'New theme' })).toBeVisible();
});
