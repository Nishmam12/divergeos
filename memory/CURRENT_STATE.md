# Current State

Short, verified snapshot. Detail lives in linked notes. Last updated: 2026-12-04 by Afnan (acting lead).

- **Phase / milestone:** Round 1 (static prototype). DV-01 to DV-09 and DV-13 to DV-17 merged; open: DV-10, DV-11, DV-12. New design is live (threads, green desk, bring back); first design saved as tag `design-v1`.
- **Deadline:** TBD (check the rulebook) · **Freeze:** 2026-12-10 18:00 UTC (proposed)
- **DV-26 Sylva restyle:** merged to `main` and published 2026-12-05. The DV-11 take, DV-23 deck screenshots and DV-25 render still show the old look.
- **On `main`:** every Round 1 route: landing, sessions, new session, workspace, analysis, interventions, report.
- **Merged, not live:** DV-18 UX guidance (#27), DV-10 deck (#28), DV-11 recorder (#26), DV-19 visual cues. Live site still serves dd2c39e: Nishmam publishes on return.
- **Also live (2026-12-04):** https://divergeos.vercel.app, Afnan's Vercel account, serving `main` at e8ad2a3 (DV-18 to DV-21 and Daniel's Analysis Next step button). Team to pick one link for the submission.
- **Blockers:** none. Live at https://divergeos.nabilishmam3.workers.dev (Cloudflare, static files, published by hand), serving `main` at dd2c39e. Vercel remains blocked.
- **Known defects / untested paths:** not tried on a real phone (touch checked by emulation). No single draft idea can be deleted. Minor, from the DV-17 review: the thread picture shows only a bar when an idea is brought back and set aside again at the same stage (its sentence is right); a drag can stay held if the window loses focus, and the next click drops it; under 700 px each thread is a tab stop twice and picture text is small; the "Brought back" notice shows even if nothing changed (stale state only); input borders are about 1.6:1 (all labelled); tags are 12 px; "Move or mark" names a panel not yet drawn; no automated test for a long unbroken title. Print checked in headless Chromium only; delete has no committed e2e.
- **Test status:** on dd2c39e (2026-12-03): npm ci; test 152/152; typecheck, lint, build, rule gate OK; e2e 59 passed, 5 skipped, locally and against the live site. Live: 7 routes return 200 at 390 and 1366 px, an unknown address returns 404, only its own host is contacted, no console errors.

## DV-26 Sylva (2026-12-05)
Merged to `main` (PR #48). The live site is unchanged until published.

## DV-27 (2026-12-05)
- DV-27 smooth scroll (Lenis wheel glide, in-page links glide, off under reduced motion) and light mode removed (always dark on screen; light palette kept for print). Merged to `main` (PR #50) and published 2026-12-05 08:30 UTC.

## DV-28 (2026-12-05)
- Webpage fixes from Afnan's audit, in review (`afnan/DV-28-web-fixes`). Checked 2026-12-05: Cloudflare (workers.dev) serves the `39dedc9` build (DV-26 and DV-27 are live there), which supersedes the "serves dd2c39e" lines above; Vercel still serves the pre-Sylva build. Open protected-path defects for the lead: `docs/handover/DV-28_PROTECTED_FINDINGS.md`.
- DV-28 and DV-29 merged to `main` (PRs #51, #52) by Afnan as acting lead; not published. Combined tree (DV-28 + DV-29 on main): npm ci; typecheck, lint, rule gate OK; unit 179/179 on Node 24.23; e2e 87 passed, 5 skipped.

## DV-31 (2026-12-05)
- DV-32: deck and video restyled to Sylva with fresh screenshots and a new demo take (branch `afnan/DV-32-sylva-pitch`).
- Pitch deck (`docs/deck/`, 7 pages) and Remotion video (`docs/video/divergeos-pitch-silent.mp4`, 179.5 s) now use SDG Target 4.4 (skills for employment) and team name men-in-the-middle. Video is still silent; voiceover and uploads pending (branch `afnan/DV-31-sdg44-team-name`).

## DV-30 (2026-12-05)
- Fixed the remaining known defects listed above (draft delete, drag on window blur, thread picture same-stage return, narrow tab stops and text, stale Brought back notice, field border contrast, 12 px tags, Move or mark wording, held-card ring). typecheck, lint (0 errors), rule gate OK; unit 182/182 on Node 24.23; e2e 93 passed, 7 skipped. Each new test (3 unit, 4 browser) failed without its fix. Merged to `main` and published to Vercel by Afnan (acting lead). Still open: real-phone check; print checked in headless Chromium only; Cloudflare (workers.dev) not republished.
- Published 2026-12-05 ~12:30 UTC: https://divergeos.vercel.app serves main at 2230e92 (DV-26 to DV-30); e2e against it 93 passed, 7 skipped. Cloudflare (workers.dev) still serves 39dedc9, without DV-28 to DV-30.
