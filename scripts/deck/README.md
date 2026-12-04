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
