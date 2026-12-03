import { DEMO, expect, test } from './fixtures';

const PLATFORM = 'Interdisciplinary research collaboration platform';
const MICRO = 'Interdisciplinary micro-projects';
const SHADOWING = 'Research shadowing programme';

test.beforeEach(async ({ page }) => {
  await page.goto(`${DEMO}/`);
  await page.getByRole('button', { name: 'Reset demo' }).click();
});

test('set-aside ideas wait in the tray and can be brought back', async ({ page }) => {
  const ideas = page.getByRole('region', { name: 'Ideas' });
  const tray = page.getByRole('region', { name: 'Set aside' });
  await expect(tray).toContainText(SHADOWING);
  await expect(tray).toContainText('Open dataset challenges hosted by departments');
  await expect(ideas).not.toContainText(SHADOWING);
  await expect(page.getByRole('heading', { name: 'Ideas (5)' })).toBeVisible();

  await tray.getByRole('button', { name: `Bring back ${SHADOWING}` }).click();
  await expect(ideas).toContainText(SHADOWING);
  await expect(page.getByRole('heading', { name: 'Ideas (6)' })).toBeVisible();
  await expect(tray).not.toContainText(SHADOWING);
});

test('keeping protects an idea, and setting aside survives a reload', async ({ page }) => {
  const keep = page.getByRole('button', { name: `Keep ${PLATFORM}`, exact: true });
  await keep.click();
  await expect(keep).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: `Set aside ${PLATFORM}`, exact: true })).toBeDisabled();

  const tray = page.getByRole('region', { name: 'Set aside' });
  await expect(tray).not.toContainText(MICRO);
  await page.getByRole('button', { name: `Set aside ${MICRO}`, exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Set aside', exact: true }).click();
  await expect(tray).toContainText(MICRO);

  await page.reload();
  await expect(tray).toContainText(MICRO);
  await expect(page.getByRole('button', { name: `Keep ${PLATFORM}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('columns follow themes, and say why they are empty', async ({ page }) => {
  const column = (name: string) => page.getByRole('group', { name: `${name} column` });
  await expect(column('Peer pathways')).toContainText('Nothing here now. This direction started with 2.');
  await expect(column('Faculty access')).toContainText('Nothing here now. This direction started with 1.');

  await expect(page.getByRole('combobox', { name: `Theme for ${PLATFORM}` })).toBeHidden();
  await page.getByRole('button', { name: `Move or mark ${PLATFORM}` }).click();
  await page.getByRole('combobox', { name: `Theme for ${PLATFORM}` }).selectOption({ label: 'Peer pathways' });
  await expect(column('Peer pathways')).toContainText(PLATFORM);

  await page.getByLabel('Search ideas').fill('booking');
  await expect(column('New project formats')).toContainText('No matches here.');
  await expect(column('New project formats')).not.toContainText('Nothing here now');
});

test('no sideways scroll on the desk', async ({ page }) => {
  await expect(page.getByRole('region', { name: 'Ideas' })).toContainText(PLATFORM);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test('moving a card by its theme keeps the keyboard where it was', async ({ page }) => {
  await page.getByRole('button', { name: `Move or mark ${PLATFORM}` }).click();
  const theme = page.getByRole('combobox', { name: `Theme for ${PLATFORM}` });
  await theme.focus();
  await theme.selectOption({ label: 'Peer pathways' });
  await expect(page.getByRole('group', { name: 'Peer pathways column' })).toContainText(PLATFORM);
  await expect(theme).toBeVisible();
  await expect(theme).toBeFocused();
  await expect(page.getByRole('button', { name: `Move or mark ${PLATFORM}` })).toHaveAttribute('aria-expanded', 'true');
});
