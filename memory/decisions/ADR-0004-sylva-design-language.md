# ADR-0004: Sylva design language

- **Status:** accepted
- **Date:** 2026-12-05
- **Owner:** Nishmam
- **Related tasks:** DV-26
- **Related ADRs:** none

## Context
Design v2 (DV-17) is live. The Sylva look from Tessera has a static prototype in `docs/design/sylva/reference/`.

## Decision
- Sylva supersedes the Design v2 look (`docs/plans/DESIGN_V2.md`). Screens, routes, threads, desk and "Bring back" stay.
- Paper is `:root` (and print). Sylva is `:root.dark` and the default on screen.
- Lexend is a local file loaded with `next/font/local`. No new packages.
- Visible text, accessible names and roles are frozen, apart from one added "Sample data" badge.

## Consequences
The demo video, deck screenshots and pitch render show the old look once this is merged. Rollback: tag `design-v2` on `main` before the first merge.

## Amendment, 2026-12-05 (accepted: the lead asked for the merge)
The lead chose to match the prototype on every screen, not only recolour. This changes layout and some wording, and adds 5.8 MB of pre-rendered film and images under `public/sylva/`, served as static files. No new packages. The live three.js scene stays out until the build phase and needs its own ADR.

## Amendment, 2026-12-05: dark only, smooth scroll (accepted: the lead asked)
- No light mode on screen: the toggle and saved choice are gone. `:root` (Paper) now serves print only.
- New package `lenis` (MIT, browser only) for wheel glide. Not started under reduced motion; touch, keyboard and scrollbar stay native.
