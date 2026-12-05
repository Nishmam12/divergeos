import type { Locator, Page } from '@playwright/test';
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

test.describe('dragging a card by its strip', () => {
  // Dragging is an extra for a pointer; phones are checked by touch emulation instead.
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1366', 'mouse dragging is a desktop check');
  });

  const card = (page: Page, title: string) =>
    page.locator('[data-card]').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
  const column = (page: Page, name: string) => page.getByRole('group', { name: `${name} column` });

  /** Picks a card up and carries it to `to`, without letting go. */
  async function carry(page: Page, title: string, to: () => Locator) {
    const grip = card(page, title).locator('[data-grip]');
    await grip.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 150));
    const from = (await grip.boundingBox())!;
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + from.width / 2 + 20, from.y + from.height / 2 + 20, { steps: 4 });
    const box = (await to().boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + Math.min(box.height / 2, 40), { steps: 10 });
  }
  const bar = (page: Page) => page.getByText('Drop here to set aside');

  test('onto a column, even below its last card, moves it there', async ({ page }) => {
    await carry(page, MICRO, () => column(page, 'Faculty access'));
    const box = (await column(page, 'Faculty access').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + 200, { steps: 5 });
    await page.mouse.up();
    await expect(column(page, 'Faculty access')).toContainText(MICRO);
    await expect(bar(page)).toBeHidden();
  });

  test('onto another card opens the merge form for those two', async ({ page }) => {
    await carry(page, MICRO, () => card(page, PLATFORM));
    await page.mouse.up();
    const dialog = page.getByRole('dialog', { name: 'Merge ideas' });
    await expect(dialog).toContainText('Merging 2 ideas');
    await dialog.getByRole('button', { name: 'Close' }).click();
    // Closing the form puts the earlier selection (none) back.
    await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
  });

  test('onto the bar asks before setting it aside', async ({ page }) => {
    await carry(page, MICRO, () => bar(page));
    // Docked: it reaches the bottom edge of the screen.
    const docked = (await page.locator('[data-drop-bar]').boundingBox())!;
    expect(docked.y + docked.height).toBe(page.viewportSize()!.height);
    await page.mouse.up();
    await page.getByRole('dialog').getByRole('button', { name: 'Set aside', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Set aside' })).toContainText(MICRO);
  });

  test('a kept idea is refused, and says why', async ({ page }) => {
    await page.getByRole('button', { name: `Keep ${PLATFORM}`, exact: true }).click();
    await carry(page, PLATFORM, () => bar(page));
    await expect(page.getByText('Stop keeping this idea first.')).toBeVisible();
    await page.mouse.up();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByText('Stop keeping this idea first.', { exact: true })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Ideas' })).toContainText(PLATFORM);
  });

  test('losing window focus puts it back', async ({ page }) => {
    await carry(page, MICRO, () => column(page, 'Faculty access'));
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await expect(bar(page)).toBeHidden();
    await page.mouse.up();
    await expect(column(page, 'New project formats')).toContainText(MICRO);
  });

  test('Escape puts it back', async ({ page }) => {
    await carry(page, MICRO, () => column(page, 'Faculty access'));
    await page.keyboard.press('Escape');
    await expect(bar(page)).toBeHidden();
    await page.mouse.up();
    await expect(column(page, 'New project formats')).toContainText(MICRO);
  });
});

test('setting aside and bringing back keep the keyboard next to the idea', async ({ page }) => {
  await page.getByRole('button', { name: `Set aside ${MICRO}`, exact: true }).press('Enter');
  await page.getByRole('dialog').getByRole('button', { name: 'Set aside', exact: true }).press('Enter');
  const back = page.getByRole('button', { name: `Bring back ${MICRO}` });
  await expect(back).toBeFocused();
  await back.press('Enter');
  await expect(page.getByRole('button', { name: `Details of ${MICRO}` })).toBeFocused();
});

test('interventions agree after an idea is brought back', async ({ page }) => {
  await page.getByRole('button', { name: `Bring back ${SHADOWING}` }).click();
  await page.getByRole('navigation', { name: 'Session' }).getByRole('link', { name: 'Interventions' }).click();
  const card = page.locator('section', { has: page.getByRole('heading', { name: 'Revisit research shadowing' }) });
  await expect(card).toContainText(`Since this was suggested, the team brought “${SHADOWING}” back.`);
  await expect(card).toContainText('Brought back');
  await expect(card).not.toContainText('No longer active');
});

test('a dismissed intervention stays fully readable', async ({ page }) => {
  await page.getByRole('navigation', { name: 'Session' }).getByRole('link', { name: 'Interventions' }).click();
  const card = page.locator('section', { has: page.getByRole('heading', { name: 'Design for faculty instead of students' }) });
  await card.getByRole('button', { name: 'Dismiss' }).click();
  await expect(card).toContainText('Dismissed');
  // Fading the whole card took its muted text below 4.5:1; the tag already says it was dismissed.
  await expect(card).toHaveCSS('opacity', '1');
});

test('a text selection released on the backdrop keeps the dialog and its draft', async ({ page }) => {
  await page.goto(`${DEMO}/`);
  await page.getByRole('button', { name: 'Add an idea' }).click();
  const dialog = page.getByRole('dialog');
  const title = dialog.getByLabel('Title');
  await title.fill('A draft worth keeping');
  const box = (await title.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(2, 2, { steps: 8 });
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  await expect(title).toHaveValue('A draft worth keeping');
});

test('an idea set aside, brought back and set aside again in one stage shows its return in the picture', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-1366', 'the wide picture holds the line controls');
  const setAside = async () => {
    await page.getByRole('button', { name: `Set aside ${MICRO}`, exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Set aside', exact: true }).click();
  };
  await setAside();
  await page.getByRole('button', { name: `Bring back ${MICRO}`, exact: true }).click();
  await setAside();
  await page.goto(`${DEMO}/analysis/`);
  const line = page
    .getByRole('group', { name: 'Where each starting idea went' })
    .filter({ visible: true })
    .getByRole('button', { name: /set aside, brought back and set aside again/ });
  await expect(line).toHaveCount(1);
  await expect(line.locator('path[stroke-dasharray]')).toHaveCount(1);
});
