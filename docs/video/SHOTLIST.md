# DV-11 demo video: shot list and narration

A silent 83-second screen take of the judge path from the live site (Sylva design) at 1600×900. The voiceover is recorded over it afterwards. Every number in the narration is one the viewer can see on screen at that moment. Do not add figures the app does not show, and no research statistics until DV-10 has checked its sources.

## Make the take
```
npx playwright test --config scripts/video/record.config.ts
ffmpeg -ss 0.7 -i ~/Videos/divergeos-dv11/judge-path.video.ts-judge-path/video.webm \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart -an \
  ~/Videos/divergeos-dv11/divergeos-demo-dv11.mp4
```
- The script clicks "Reset demo" first, so the numbers are the same on every take.
- The config launches system `/usr/bin/chromium`: Playwright's bundled Chromium cannot decode the H.264 hero film, so it shows a frozen frame. Install Chromium or change `executablePath` in `scripts/video/record.config.ts`.
- The first 0.7 s (the reset, then the page loading) is trimmed off; the trim equals the `landing` beat time, so beat times below are the log minus 0.7 s.
- `VIDEO_BASE_URL=http://localhost:3000` records a local build instead (`npm run build && npm start`).
- The current silent take is committed as `docs/video/divergeos-demo-dv11.mp4`; copy a new take over it. Every committed version stays in Git history, so commit only takes worth keeping.

## Beats and narration
Times are in the trimmed mp4 (the pitch video shows it from 0:30, so add 30 s for pitch time). They come from the recorder's `beat` log lines minus the 0.7 s trim. Each caption line in `narration.json` needs at most 2.5 words a second.

| Take time | Pitch time | On screen | Caption (`narration.json`) |
|---|---|---|---|
| 0:00 | 0:30 | Landing hero: "Think together. Don't think alike." over the film | Eight ideas went in. Where did they go? Everything you'll see is illustrative demo data. |
| 0:06 | 0:36 | "Play the session" carries the eight ideas through the stages | DivergeOS follows a team's ideas from the moment each person writes them alone... |
| 0:15 | 0:45 | Demo workspace, then the set-aside tray | This is a fictional student team... two are set aside |
| 0:24 | 0:54 | Analysis headline, 2 of 4; "Step through stages" at 0:29 | The analysis replays the session... 80% |
| 0:37 | 1:07 | Idea map and Directions | On the map, the final ideas cluster inside the AI default zone... |
| 0:45 | 1:15 | What disappeared | Here is what disappeared, and where... |
| 0:55 | 1:25 | Interventions: Accept at 1:00 | DivergeOS suggests ways back. The team accepts one... |
| 1:00 | 1:30 | Complete at 1:02 | Completing it adds a new idea, cross-department shadowing weeks. |
| 1:05 | 1:35 | Analysis after the intervention, 3 of 4 | The analysis updates. Three of the four... |
| 1:11 | 1:41 | Report: diversity comparison with the after-intervention column, interventions | The report records it... |

## Checked on the take (2026-12-05 UTC, https://divergeos.vercel.app)
- Recorder beat log (seconds since page open): landing 0.7, play the session 6.8, workspace 15.8, analysis 25.1, step through stages 30.2, idea map 38.2, what disappeared 46.4, interventions 55.6, accepted 60.9, completed 62.9, recovered 66.0, report 72.0, end 82.9.
- ffprobe: H.264, 1600×900, 83.16 s after the trim. It fits the 84 s demo window; the last frame holds for the remaining 0.8 s.
- The script passes; the hero film plays in the first seconds of the take.
