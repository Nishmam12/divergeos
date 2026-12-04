# Current State

Short, verified snapshot. Detail lives in linked notes. Last updated: 2026-12-04 by Afnan (acting lead).

- **Phase / milestone:** Round 1 (static prototype). DV-01 to DV-09 and DV-13 to DV-17 merged; open: DV-10, DV-11, DV-12. New design is live (threads, green desk, bring back); first design saved as tag `design-v1`.
- **Deadline:** TBD (check the rulebook) · **Freeze:** 2026-12-10 18:00 UTC (proposed)
- **On `main`:** every Round 1 route: landing, sessions, new session, workspace, analysis, interventions, report.
- **In review:** DV-18 UX guidance (PR #27) and DV-10 pitch deck (PR #28, stacked on #27), awaiting merge; DV-11 (PR #26). Live site still serves dd2c39e: Nishmam publishes on return.
- **Blockers:** none. Live at https://divergeos.nabilishmam3.workers.dev (Cloudflare, static files, published by hand), serving `main` at dd2c39e. Vercel remains blocked.
- **Known defects / untested paths:** not tried on a real phone (touch checked by emulation). No single draft idea can be deleted. Minor, from the DV-17 review: the thread picture shows only a bar when an idea is brought back and set aside again at the same stage (its sentence is right); a drag can stay held if the window loses focus, and the next click drops it; under 700 px each thread is a tab stop twice and picture text is small; the "Brought back" notice shows even if nothing changed (stale state only); input borders are about 1.6:1 (all labelled); tags are 12 px; "Move or mark" names a panel not yet drawn; no automated test for a long unbroken title. Print checked in headless Chromium only; delete has no committed e2e.
- **Test status:** on dd2c39e (2026-12-03): npm ci; test 152/152; typecheck, lint, build, rule gate OK; e2e 59 passed, 5 skipped, locally and against the live site. Live: 7 routes return 200 at 390 and 1366 px, an unknown address returns 404, only its own host is contacted, no console errors.
