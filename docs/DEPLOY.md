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
