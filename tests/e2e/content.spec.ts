import { demoSession } from '../../src/data/demo';
import { DEMO, expect, test } from './fixtures';

// What each user-journey screen must show, beyond "it loads" (routes.spec).
// The workspace is not an analytics view, so it carries no demo banner (only its Guard dialog does).
// Workspace checks stay off the keep/set-aside/delete controls that DV-14 is changing.

test('landing: sections, demo preview and its banner', async ({ page }) => {
  await page.goto('/');
  for (const name of ['How a session runs', 'What it gives a team', "Who it's for"]) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
  }
  await expect(page.getByText('Illustrative demo data.').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open the full analysis' })).toHaveAttribute('href', `${DEMO}/analysis/`);
  await expect(page.getByRole('link', { name: 'Start a session' })).toHaveAttribute('href', '/app/new/');
});

test('dashboard: lists the demo session and links to a new one', async ({ page }) => {
  await page.goto('/app/');
  await expect(page.getByRole('heading', { level: 1, name: 'Sessions' })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: 'New session' })).toHaveAttribute('href', '/app/new/');
  await expect(page.getByRole('link', { name: demoSession.title }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Recent activity' })).toBeVisible();
});

test('new session: the form fields are there', async ({ page }) => {
  await page.goto('/app/new/');
  await expect(page.getByRole('heading', { level: 1, name: 'Start with what people think alone.' })).toBeVisible();
  for (const label of ['Title', 'Problem statement', 'Team size']) {
    await expect(page.getByLabel(label, { exact: false }).first()).toBeVisible();
  }
});

test('workspace: demo ideas and search', async ({ page }) => {
  await page.goto(`${DEMO}/`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(demoSession.title);
  await expect(page.getByRole('region', { name: 'Search and filter ideas' }).or(page.getByRole('search'))).toBeVisible();
  await expect(page.getByRole('region', { name: 'Ideas' })).toContainText('Interdisciplinary research collaboration platform');
});
