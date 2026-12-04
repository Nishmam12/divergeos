# 3-minute pitch video: recording script

Rulebook 3.3 time plan. The visuals are a silent Remotion render, `docs/video/divergeos-pitch-silent.mp4` (1920×1080, 30 fps, 179.5 s, composition `Pitch`). Its source is `scripts/video/pitch/`. The on-screen captions use this same text, from `docs/video/narration.json`.

## Record the voiceover
1. Play the silent render and read each line when its caption appears. Aim for about 2.5 words a second. Keep the whole take under 3:00.
2. Save it as one file, for example `voice.wav`.
3. Mux it in:

```bash
ffmpeg -i docs/video/divergeos-pitch-silent.mp4 -i voice.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest docs/video/divergeos-pitch.mp4
```

4. Upload to YouTube as unlisted or public. Check that it is 3:00 or shorter.

The voice is a team member, not AI, so rule 7.2 asks for no label. If an AI voice is used instead, add a visible label and list the tool in README.md.

## 0:00–0:08 · Introduction

| Starts | Line |
|---|---|
| 0:00 | We are team DivergeOS: Nabil Ishmam, Quazi Unjurn Daniel and Afnan Mojumder. |
| 0:04 | Our product is DivergeOS. Think together. Don't think alike. |

## 0:08–0:30 · Introduction

| Starts | Line |
|---|---|
| 0:08 | Bangladesh has 4.8 million university-level students, and more than 900,000 unemployed graduates. |
| 0:14 | Group projects are where students learn to solve problems together. Now those groups brainstorm with AI. |
| 0:21 | Studies find AI pulls a team's ideas toward the same answer, and nobody records the directions that quietly disappear. |

## 0:30–1:54 · How it works (demo take)

| Starts | Line |
|---|---|
| 0:30 | Eight ideas went in. Where did they go? DivergeOS follows a team's ideas from the moment each person writes them alone, through AI-assisted rewrites, to the final concepts. |
| 0:39 | Everything you'll see is illustrative demo data. |
| 0:45 | This is a fictional student team. Their ideas sit in themes, and two have been set aside: research shadowing, and open dataset challenges. |
| 0:55 | The analysis replays the session. The team started with four directions. By the end, only two are still represented, and 80% of the grouped ideas sit in one of them. |
| 1:08 | On the map, the final ideas cluster inside the AI default zone, marked by hand-written samples of generic AI answers. |
| 1:17 | Here is what disappeared, and where. Not represented isn't the same as rejected. It's a prompt to check the choice. |
| 1:26 | DivergeOS suggests ways back. The team accepts one: revisit research shadowing. Completing it adds a new idea, cross-department shadowing weeks. |
| 1:36 | The analysis updates. Three of the four starting directions are represented again. |
| 1:42 | The report records it: where the team started, where it ended, and what changed after the intervention. |

## 1:54–2:25 · Architecture and tech

| Starts | Line |
|---|---|
| 1:54 | What you saw is our Round 1 prototype: a static Next.js web app on demo data, checked by more than 200 automated tests. |
| 2:01 | In the ten-day build phase we add three parts. Supabase, with Postgres and pgvector, keeps sessions in sync across devices. |
| 2:09 | A Python service embeds each idea with small CPU models and clusters them. Several language models sample the AI default zone. |
| 2:17 | The numbers stay deterministic. Language models only write explanations and divergent rewrites. |

## 2:25–2:45 · UN SDG Target 4.7

| Starts | Line |
|---|---|
| 2:25 | DivergeOS supports UN SDG Target 4.7: the skills learners need for sustainable development, including appreciation of diversity. |
| 2:32 | Every student's own idea stays visible, so quieter voices are not lost when a team converges. |
| 2:38 | Per course, we report directions kept, ideas in the AI default zone, and lost directions revisited. |

## 2:45–2:59 · Future plan

| Starts | Line |
|---|---|
| 2:45 | Students use DivergeOS free. Universities pay per course or per department. |
| 2:49 | We start with free pilots in three courses in 2027, then private universities in Dhaka, then across Bangladesh. |
| 2:56 | Think together. Don't think alike. |

## Check before recording
- Team name: the script says "team DivergeOS". Change it if the registered team name is different.
- Figures and their sources: `docs/claims.md`.
