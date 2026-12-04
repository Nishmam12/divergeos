# 3-minute pitch video (Remotion)

Renders `docs/video/divergeos-pitch-silent.mp4`: 1920×1080, 30 fps, 179.5 s, composition `Pitch`, following the rulebook 3.3 time plan. Captions and scene timing come from `docs/video/narration.json`. The demo footage is `docs/video/divergeos-demo-dv11.mp4`, served as the public folder (see `remotion.config.ts`).

```bash
cd scripts/video/pitch
npm ci
npx remotion studio                       # preview and edit
npx remotion render Pitch ../../../docs/video/divergeos-pitch-silent.mp4 --codec=h264 --crf=20
```

To add the voiceover, see `docs/video/PITCH_SCRIPT.md`. This is a separate package, not part of the web app. The app's lint and typecheck ignore this folder.
