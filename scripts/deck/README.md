# Pitch deck builder

Builds `docs/deck/DivergeOS-pitch.pptx` (7 slides, rulebook 3.2) with pptxgenjs. Screenshots are in `images/`, and research claims for slide text are in `claims.json`. Sources for every figure: `docs/claims.md`.

```bash
cd scripts/deck
npm ci
npm run build
soffice --headless --convert-to pdf --outdir ../../docs/deck ../../docs/deck/DivergeOS-pitch.pptx
pdfinfo ../../docs/deck/DivergeOS-pitch.pdf   # must be 7 pages or fewer
```

This is a separate package, not part of the web app. The app's lint and typecheck ignore this folder.

## Look

The deck follows the site's Sylva design (`docs/design/sylva/tokens.json`): olive ground, Lexend Light display type, Lexend body, lichen kickers, cream cards. It needs the fonts "Lexend" and "Lexend Light" installed locally so LibreOffice embeds them in the PDF (`pdffonts docs/deck/DivergeOS-pitch.pdf`). The cover backdrop is built at run time from `public/sylva/film/desktop-poster.webp` (written to `images/cover-bg.jpg`).

To install the fonts: `mkdir -p ~/.local/share/fonts/lexend && uvx --from "fonttools[woff]" python scripts/deck/make-lexend.py src/app/fonts/lexend-latin.woff2 ~/.local/share/fonts/lexend && fc-cache -f` (run from the repo root).

## Screenshots

`images/*.png` are captured from the live site by `capture.mjs`. Run it from the repo root so `@playwright/test` resolves:

```bash
node scripts/deck/capture.mjs              # https://divergeos.vercel.app
BASE=http://localhost:3000 node scripts/deck/capture.mjs
```

It resets the demo, captures the landing, workspace, Diversity Guard, analysis views, then accepts and completes "Revisit research shadowing" (as `tests/e2e/judge-path.spec.ts` does) before capturing the intervention card and the report. Images are 2x. If an image size changes, update the `fit(pw, ph, ...)` sizes in `build-deck.cjs` (`file images/*.png`).
