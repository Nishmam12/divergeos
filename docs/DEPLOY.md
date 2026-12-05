# Publishing the site

**Live:** https://divergeos.nabilishmam3.workers.dev

Hosted for the time being on Cloudflare Workers as **static files only** (no server script), under the lead's Cloudflare account. Merging to `main` does **not** update the site. Only the lead publishes.

## Publish again

1. On a clean, up-to-date `main`, in the repository: `npm ci`, `npm run build`, `npm run rule-gate`.
2. Make an empty folder **outside the repository** and put this `wrangler.jsonc` in it, with `directory` set to the full path of the repository's `out/` folder:

```jsonc
{
  "name": "divergeos",
  "compatibility_date": "2026-11-29",
  "workers_dev": true,
  "preview_urls": false,
  "assets": {
    "directory": "<full path to the repository>/out",
    "html_handling": "auto-trailing-slash",
    "not_found_handling": "404-page"
  }
}
```

3. From that folder: `npx wrangler@4.170.0 deploy --dry-run`, then `npx wrangler@4.170.0 deploy`. Sign in with `npx wrangler@4.170.0 login` if asked.
4. Open the site: landing page, demo analysis, one new session, and a made-up address (it should show "page not found").

**Never run `wrangler` from inside the repository.** On 2026-12-03, `wrangler pages project create` (4.170.0) run there detected Next.js and converted the project to a server build: it installed packages, rewrote `package.json`, and created a storage bucket. A server build breaks the Round 1 rule.

Leave Web Analytics and other dashboard add-ons off. The app tells users nothing is sent anywhere.

## Versions

| Published (UTC) | Commit | Worker version |
|---|---|---|
| 2026-12-05 08:30 | 39dedc9 (smooth scroll, dark only, DV-27) | `4713de51-4cc8-4c39-b27e-8d78f039ad4e` |
| 2026-12-05 07:50 | 774fd3f (Sylva design, DV-26) | `4250db22-2a8d-41e0-9351-eeeeb92a2054` |
| 2026-12-03 18:44 | dd2c39e (design v2) | `0a16a48c-46cb-4575-b76c-1021e8ce8824` |
| 2026-12-03 | tag `design-v1` (first design) | `9e9d4ba4-4bd8-4341-88f1-5450a32a2aad` |

## Go back to the first design

The first design is tag `design-v1` (published 2026-12-03 as Worker version `9e9d4ba4-4bd8-4341-88f1-5450a32a2aad`).

- **Live site, fastest:** from the publishing folder outside the repository, `npx wrangler@4.170.0 rollback 9e9d4ba4-4bd8-4341-88f1-5450a32a2aad --name divergeos`. Cloudflare only keeps recent versions; if it refuses, rebuild instead.
- **Rebuild it:** `git worktree add ../divergeos-v1 design-v1`, then `npm ci` and `npm run build` there, and publish that `out/` folder with the steps above. This gives the first design **and** the first design's features: later fixes are not in it. That folder is a checkout of the repository, so never run `wrangler` inside it either: point a copy of the publishing folder's config at `../divergeos-v1/out`.
- **Keep later fixes, drop only the new look:** revert the redesign's merge commits (`git revert -m 1 <merge sha>`), newest first.

Before Sylva: tag `design-v2`, Worker version `0a16a48c-46cb-4575-b76c-1021e8ce8824` (`wrangler rollback`, from the publishing folder).
