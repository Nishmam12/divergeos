// Re-captures the deck screenshots from the live site. Run from the REPO ROOT: node scripts/deck/capture.mjs
// Override the site with BASE=http://localhost:3000.
import { chromium } from '@playwright/test';

const BASE = process.env.BASE || 'https://divergeos.vercel.app';
const DEMO = '/app/session/demo-research-access';
const OUT = new URL('./images/', import.meta.url).pathname;

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 })).newPage();
const shot = (name, opts) => page.screenshot({ path: OUT + name + '.png', ...opts });
const section = (h) => page.locator('section', { has: page.getByRole('heading', { name: h, exact: true }) }).first();
const go = async (p) => { await page.goto(BASE + p); await page.waitForTimeout(2500); };
// Clip the union of several locators (used to include the map and its directions panel).
const union = async (locs) => {
  const bs = await Promise.all(locs.map((l) => l.boundingBox()));
  const x = Math.min(...bs.map((b) => b.x)), y = Math.min(...bs.map((b) => b.y));
  const r = Math.max(...bs.map((b) => b.x + b.width)), btm = Math.max(...bs.map((b) => b.y + b.height));
  return { x, y, width: r - x, height: btm - y };
};

await go('/');
await shot('landing');

await go(DEMO + '/');
await page.getByRole('button', { name: 'Reset demo' }).click();
await page.waitForTimeout(800);
await shot('workspace');
// Diversity Guard dialog.
await page.getByRole('button', { name: /^Preview an AI rewrite of Interdisciplinary micro-projects/ }).click();
const dlg = page.getByRole('dialog');
await dlg.waitFor();
await page.waitForTimeout(500);
await dlg.screenshot({ path: OUT + 'guard.png' });
await page.keyboard.press('Escape');

await go(DEMO + '/analysis/');
await page.getByRole('button', { name: 'Reset demo' }).click();
await page.waitForTimeout(800);
await shot('analysis-top', { clip: { x: 0, y: 0, width: 1366, height: 1100 }, fullPage: true });
const map = section('Idea map'), dirs = section('Directions');
await page.screenshot({ path: OUT + 'map.png', fullPage: true, clip: await union([map, dirs]) });
await section('Where each starting idea went').screenshot({ path: OUT + 'threads.png' });
await section('What disappeared').screenshot({ path: OUT + 'disappeared.png' });

// Accept and complete the hero intervention (as tests/e2e/judge-path.spec.ts does).
await section('What disappeared').getByRole('link', { name: 'See ways to revisit these' }).click();
const card = section('Revisit research shadowing');
await card.getByRole('button', { name: 'Accept' }).click();
await card.getByRole('button', { name: 'Complete' }).click();
await card.getByText('Added: Cross-department shadowing weeks').waitFor();
await page.waitForTimeout(500);
await card.screenshot({ path: OUT + 'intervention.png' });

await page.getByRole('navigation', { name: 'Session' }).getByRole('link', { name: 'Report' }).click();
await page.getByRole('columnheader', { name: 'After intervention' }).waitFor();
await page.waitForTimeout(1500);
await shot('report-top');
await section('Diversity comparison').screenshot({ path: OUT + 'report-comparison.png' });

await browser.close();
