import { expect, test } from './fixtures';

test('a draft can be deleted during independent thinking, and is gone after a reload', async ({ page }) => {
  await page.goto('/app/new/');
  await page.getByLabel('Title').fill('Delete check');
  await page.getByLabel('Problem statement').fill('Can a first draft be removed?');
  await page.getByRole('button', { name: 'Create session' }).click();

  await page.getByRole('button', { name: 'Add an idea' }).click();
  const add = page.getByRole('dialog', { name: 'Add an idea' });
  await add.getByLabel('Title').fill('Throwaway idea');
  await add.getByLabel('Description').fill('Written by mistake.');
  await add.getByRole('button', { name: 'Add idea' }).click();

  await page.getByRole('button', { name: 'Edit Throwaway idea' }).click();
  await page.getByRole('dialog', { name: 'Edit idea' }).getByRole('button', { name: 'Delete this draft' }).click();

  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByText('Deleted "Throwaway idea".')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add an idea' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Throwaway idea' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'No ideas yet' })).toBeVisible();
});
