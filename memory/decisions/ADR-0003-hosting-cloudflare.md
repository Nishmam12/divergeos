# ADR-0003: Host the prototype on Cloudflare for now

- **Status:** ACCEPTED
- **Date:** 2026-12-03
- **Owner:** Nishmam
- **Related tasks:** DV-12
- **Related ADRs:** 0002

## Context
Vercel refused to create the project (team blocked for exceeding fair use limits). The build is plain static files.

## Options considered
1. Wait for Vercel: no new setup, unknown delay.
2. Cloudflare Workers, static assets only: already signed in; free address; deploys by hand.
3. Cloudflare Pages: Wrangler 4.170.0 redirected project creation to a server build, which the rule gate forbids.

## Decision
Option 2, for the time being. Steps are in `docs/DEPLOY.md`.

## Consequences
- Positive: the site is live with no change to the build.
- Negative/tradeoffs: publishing is manual; the address contains the account's name.
- Security/privacy effects: the site is public to anyone with the link; it holds only fictional demo data.
- Operational effects: only the lead can publish.

## Evidence and validation
Live check at 1366 and 390 px: judge path completes, no failed requests or console errors, every request to the one host, unknown address returns 404.

## Revisit when
The Vercel block is lifted, or the rulebook names a host.
