# DV-11 demo video: shot list and narration

A silent 84-second screen take of the judge path from the live site at 1366×768. The voiceover is recorded over it afterwards. Every number in the narration is one the viewer can see on screen at that moment. Do not add figures the app does not show, and no research statistics until DV-10 has checked its sources.

## Make the take
```
npx playwright test --config scripts/video/record.config.ts
ffmpeg -ss 0.3 -i ~/Videos/divergeos-dv11/judge-path.video.ts-judge-path/video.webm \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart -an \
  ~/Videos/divergeos-dv11/divergeos-demo-dv11.mp4
```
- The script clicks "Reset demo" first, so the numbers are the same on every take.
- The first 0.3 s shows that reset and is trimmed off.
- `VIDEO_BASE_URL=http://localhost:3000` records a local build instead (`npm run build && npm start`).
- The current silent take is committed as `docs/video/divergeos-demo-dv11.mp4`; copy a new take over it. Every committed version stays in Git history, so commit only takes worth keeping.

## Beats and narration
Times are in the trimmed mp4. They come from the recorder's `beat` log lines minus the 0.3 s trim, and they match ffmpeg scene detection within 0.2 s. Each line was counted against its beat and needs at most 2.5 words a second.

| Time | On screen | Narration |
|---|---|---|
| 0:00–0:15 | Landing. "Play the session" carries the eight starting ideas through the stages | "Eight ideas went in. Where did they go? DivergeOS follows a team's ideas from the moment each person writes them alone, through AI-assisted rewrites, to the final concepts. Everything you'll see is illustrative demo data." |
| 0:15–0:25 | Demo workspace: one column per theme, then the set-aside tray | "This is a fictional student team. Their ideas sit in themes, and two of them have been set aside: research shadowing, and open dataset challenges." |
| 0:25–0:38 | Analysis headline, 2 of 4. "Step through stages" plays the threads | "The analysis replays the session. The team started with four directions. By the end, only two are still represented, and 80% of the grouped ideas sit in one of them." |
| 0:38–0:47 | Idea map and Directions | "On the map, the final ideas cluster inside the AI default zone, marked by hand-written samples of generic AI answers." |
| 0:47–0:56 | What disappeared | "And here is what disappeared, and where. Not represented isn't the same as rejected. It's a prompt to check the choice." |
| 0:56–1:06 | Interventions: accept and complete "Revisit research shadowing" | "DivergeOS suggests ways back. The team accepts one: revisit research shadowing. Completing it adds a new idea, cross-department shadowing weeks." |
| 1:06–1:12 | Analysis after the intervention, 3 of 4 | "The analysis updates. Three of the four starting directions are represented again." |
| 1:12–1:24 | Report: summary, diversity comparison with the after-intervention column, interventions | "Then the report records it: where the team started, where it ended, and what changed after the intervention. Think together. Don't think alike." |

## Checked on the take (2026-12-04 UTC, https://divergeos.vercel.app at e8ad2a3)
- ffprobe: H.264, 1366×768, yuv420p, 83.96 s.
- The script passes: every expected number appears where the e2e judge path expects it.
- Beat starts from the recorder log, minus the trim, are within 1 s of the table: 0:15.5, 0:25.8, 0:38.8, 0:47.0, 0:56.2, 1:06.5, 1:12.6, end 1:24.
- A contact sheet with one frame every 5 s shows the current design (light mode) and each beat. Not watched in real time.
- Playwright's encoder makes the text a little soft. If a sharper take is wanted, run the script headed and capture the window with `gpu-screen-recorder`.
