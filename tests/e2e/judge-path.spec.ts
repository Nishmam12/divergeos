import { demoSession } from '../../src/data/demo';
import { DEMO, expect, test } from './fixtures';

// The 90-second judge path.
test('landing links to the demo session', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Explore the demo', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(DEMO));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(demoSession.title);
});

test('lost direction is found, revisited and shows up in the report', async ({ page }) => {
  await page.goto(`${DEMO}/analysis/`);
  await page.getByRole('button', { name: 'Reset demo' }).click();

  // Map and what disappeared, before any intervention.
  await expect(page.getByRole('heading', { name: 'Idea map' })).toBeVisible();
  const directions = page.getByText('Starting directions represented').locator('..');
  await expect(directions).toContainText('2 of 4');
  const disappeared = page.locator('section', { has: page.getByRole('heading', { name: 'What disappeared' }) });
  await expect(disappeared).toContainText('Research shadowing programme');

  // Accept and complete the hero intervention.
  await disappeared.getByRole('link', { name: 'See ways to revisit these' }).click();
  const card = page.locator('section', { has: page.getByRole('heading', { name: 'Revisit research shadowing' }) });
  await card.getByRole('button', { name: 'Accept' }).click();
  await card.getByRole('button', { name: 'Complete' }).click();
  await expect(card).toContainText('Added: Cross-department shadowing weeks');
  await expect(page.getByText('Starting directions represented now: 3 of 4.')).toBeVisible();

  // The analysis recovers.
  await page.getByRole('link', { name: 'See the analysis' }).click();
  await expect(directions).toContainText('3 of 4');
  const interventionsRow = page.getByRole('row', { name: /^Interventions/ });
  await expect(interventionsRow.getByRole('cell')).toHaveText(['0', '0', '1']);

  // The report carries the after-intervention column.
  await page.getByRole('navigation', { name: 'Session' }).getByRole('link', { name: 'Report' }).click();
  await expect(page.getByRole('columnheader', { name: 'After intervention' })).toBeVisible();
  await expect(page.getByRole('row', { name: /^Starting directions represented/ }).getByRole('cell')).toHaveText([
    '4 of 4',
    '2 of 4',
    '3 of 4',
  ]);
  await expect(page.getByText('Completed. Added "Cross-department shadowing weeks".')).toBeVisible();
});

test('interventions: dismiss and restore', async ({ page }) => {
  await page.goto(`${DEMO}/interventions/`);
  const card = page.locator('section', { has: page.getByRole('heading', { name: 'Design for faculty instead of students' }) });
  await card.getByRole('button', { name: 'Dismiss' }).click();
  await expect(card).toContainText('Dismissed');
  await card.getByRole('button', { name: 'Restore' }).click();
  await expect(card.getByRole('button', { name: 'Accept' })).toBeVisible();
});

test('report has a print button and hides it in print', async ({ page }) => {
  await page.goto(`${DEMO}/report/`);
  const print = page.getByRole('button', { name: 'Print or save as PDF' });
  await expect(print).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(print).toBeHidden();
});
