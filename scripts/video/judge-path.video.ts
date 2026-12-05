import { expect, test, type Locator, type Page } from '@playwright/test';

// DV-11: the 90-second judge path, paced for a viewer. Beats match docs/video/SHOTLIST.md.
// Selectors come from tests/e2e/judge-path.spec.ts; waits here are for the viewer, not for sync.
const DEMO = '/app/session/demo-research-access';
const hold = (page: Page, s: number) => page.waitForTimeout(s * 1000);
// Logs when each beat starts, in seconds since the page (and so the video) opened.
let t0 = 0;
const beat = (name: string) => console.log(`beat ${((Date.now() - t0) / 1000).toFixed(1)}s ${name}`);

// Smooth-scroll so `el` sits `offset` px below the top of the viewport.
async function scrollTo(page: Page, el: Locator, offset = 80) {
  await el.evaluate((node, off) => {
    window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY - off, behavior: 'smooth' });
  }, offset);
  await hold(page, 1.2);
}

test('judge path', async ({ page }) => {
  t0 = Date.now();
  // Clean state: Reset demo on a page that has it, then start the take on the landing.
  await page.goto(`${DEMO}/`);
  await page.getByRole('button', { name: 'Reset demo' }).click();

  // Beat 1: landing, play the eight ideas through the stages.
  await page.goto('/');
  beat('landing');
  await hold(page, 6); // the Sylva hero film plays
  await page.getByRole('button', { name: 'Play the session' }).click();
  beat('play the session');
  await hold(page, 9);
  await page.getByRole('link', { name: 'Explore the demo', exact: true }).click();

  // Beat 2: the demo workspace, then the set-aside tray.
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  beat('workspace');
  await hold(page, 4);
  await scrollTo(page, page.getByRole('heading', { name: /^Set aside/ }), 200);
  await hold(page, 4);

  // Beat 3: analysis headline, step the map through the stages, the directions panel.
  await page.getByRole('navigation', { name: 'Session' }).getByRole('link', { name: 'Analysis' }).click();
  await expect(page.getByText('Starting directions represented').first()).toBeVisible();
  beat('analysis');
  await hold(page, 5);
  await page.getByRole('button', { name: 'Step through stages' }).click();
  beat('step through stages');
  await hold(page, 8);
  beat('idea map');
  await scrollTo(page, page.getByRole('heading', { name: 'Idea map' }));
  await hold(page, 7);

  // Beat 4: what disappeared.
  const disappeared = page.locator('section', { has: page.getByRole('heading', { name: 'What disappeared' }) });
  beat('what disappeared');
  await scrollTo(page, disappeared);
  await expect(disappeared).toContainText('Research shadowing programme');
  await hold(page, 8);

  // Beat 5: accept and complete the hero intervention.
  await disappeared.getByRole('link', { name: 'See ways to revisit these' }).click();
  beat('interventions');
  const card = page.locator('section', { has: page.getByRole('heading', { name: 'Revisit research shadowing' }) });
  await hold(page, 1);
  await scrollTo(page, card, 120);
  await hold(page, 3);
  await card.getByRole('button', { name: 'Accept' }).click();
  beat('accepted');
  await hold(page, 2);
  await card.getByRole('button', { name: 'Complete' }).click();
  beat('completed');
  await expect(page.getByText('Starting directions represented now: 3 of 4.')).toBeVisible();
  await hold(page, 3);

  // Beat 6: the analysis recovers.
  await page.getByRole('link', { name: 'See the analysis' }).click();
  beat('recovered');
  await expect(page.getByText('Starting directions represented').first().locator('..')).toContainText('3 of 4');
  await hold(page, 6);

  // Beat 7: the report with its after-intervention column.
  await page.getByRole('navigation', { name: 'Session' }).getByRole('link', { name: 'Report' }).click();
  beat('report');
  await hold(page, 2);
  await scrollTo(page, page.getByRole('heading', { name: 'Diversity comparison' }));
  await expect(page.getByRole('columnheader', { name: 'After intervention' })).toBeVisible();
  await hold(page, 5);
  await scrollTo(page, page.getByRole('heading', { name: 'Interventions', exact: true }));
  await hold(page, 1.5);
  beat('end');
});
