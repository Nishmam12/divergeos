# ADR-0002: Fully static export

- **Status:** accepted · 2026-12-03 · lead
- **Context:** Round 1 allows no backend. A dynamic `/app/session/[id]` route would deploy as a server function.
- **Decision:** `output: "export"` with `trailingSlash`. The demo has its own paths; browser-created sessions share `/app/session/local/?id=`. `cacheComponents` and `partialPrefetching` are off (unsupported with export).
- **Consequences:** Any static host works. `scripts/fix-export.mjs` runs after build to repair a Next 16.5 Windows bug in prefetch filenames. The build phase will need this revisited.
