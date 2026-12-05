# 3-minute pitch video (Remotion)

Renders `docs/video/divergeos-pitch-silent.mp4`: 1920×1080, 30 fps, 179.5 s, composition `Pitch`, following the rulebook 3.3 time plan. Captions and scene timing come from `docs/video/narration.json`. The look follows the site's Sylva design (`docs/design/sylva/tokens.json`): Lexend is loaded from `docs/video/lexend-latin.woff2` and the title and end cards use `docs/video/sylva-poster.webp`. The demo footage (1600×900, recorded from the live site by `scripts/video/judge-path.video.ts`, see `docs/video/SHOTLIST.md`) is `docs/video/divergeos-demo-dv11.mp4`, served as the public folder (see `remotion.config.ts`).

```bash
cd scripts/video/pitch
npm ci
npx remotion studio                       # preview and edit
npx remotion render Pitch ../../../docs/video/divergeos-pitch-silent.mp4 --codec=h264 --crf=20
```

To add the voiceover, see `docs/video/PITCH_SCRIPT.md`. This is a separate package, not part of the web app. The app's lint and typecheck ignore this folder.
