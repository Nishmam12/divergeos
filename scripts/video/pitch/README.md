# 3-minute pitch video (Remotion)

Renders `docs/video/divergeos-pitch.mp4`: 1920×1080, 30 fps, composition `Pitch` (192.5 s as rendered; the committed file is sped up 1.0755× to 179.0 s to fit the 3:00 limit, see below), with the recorded voiceover `docs/video/divergeos-voiceover.aac`. No captions. Scene and reveal timing follow the recording: `docs/video/narration.json` holds its transcript with word-level times, and the demo take is re-timed between the `beats` anchors so each screen lands on the line that describes it. After a new recording, update those times and the `useIn` times in `src/Pitch.tsx`. The look follows the site's Sylva design (`docs/design/sylva/tokens.json`): Lexend is loaded from `docs/video/lexend-latin.woff2` and the title and end cards use `docs/video/sylva-poster.webp`. The demo footage (1600×900, recorded from the live site by `scripts/video/judge-path.video.ts`, see `docs/video/SHOTLIST.md`) is `docs/video/divergeos-demo-dv11.mp4`, served as the public folder (see `remotion.config.ts`).

```bash
cd scripts/video/pitch
npm ci
npx remotion studio                       # preview and edit
npx remotion render Pitch ../../../docs/video/divergeos-pitch.mp4 --codec=h264 --crf=20
```

This is a separate package, not part of the web app. The app's lint and typecheck ignore this folder.


The Remotion render runs 192.5 s, over the 3:00 limit. The committed `docs/video/divergeos-pitch.mp4` is that render sped up 1.0755× (picture and voice together; `atempo` keeps the voice's pitch) to 179.0 s:

`ffmpeg -i out.mp4 -filter_complex "[0:v]setpts=PTS/1.0755[v];[0:a]atempo=1.0755[a]" -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart docs/video/divergeos-pitch.mp4`
