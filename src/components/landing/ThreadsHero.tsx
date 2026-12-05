"use client";

// The opening of the landing page: the demo session's own ideas, followed through the stages.
import Link from "next/link";
import { useEffect, useState } from "react";
import { headline } from "@/components/analysis/model";
import { Threads } from "@/components/threads/Threads";
import { Button, DemoDataBanner, SNAPSHOT_LABEL, Segmented, buttonClass } from "@/components/ui";
import { demoSession } from "@/data/demo";
import { analyze, availableStages } from "@/lib/metrics";
import { sessionHref } from "@/lib/routes";
import type { SnapshotStage } from "@/types";

const STEP_MS = 1800;
const stages = availableStages(demoSession);

export function ThreadsHero() {
  const [stage, setStage] = useState<SnapshotStage>(demoSession.snapshotStage);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const next = stages[stages.indexOf(stage) + 1];
    const timer = setTimeout(() => (next ? setStage(next) : setPlaying(false)), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, stage]);

  return (
    <section aria-labelledby="hero-heading" className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:pt-16">
      <h1 id="hero-heading" className="max-w-4xl text-[2.5rem] leading-[1.05] sm:text-[3.5rem]">
        Eight ideas went in. Where did they go?
      </h1>
      <p className="mt-4 text-[1.25rem] font-light text-prose">Think together. Don&apos;t think alike.</p>
      <p className="mt-3 max-w-2xl text-muted">
        DivergeOS records the ideas people had on their own, tracks how they change during AI-assisted collaboration, and
        shows where the team converged, which directions disappeared and how to revisit them.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={sessionHref(demoSession)} className={buttonClass("primary")}>Explore the demo</Link>
        <Link href="/app/new/" className={buttonClass("secondary")}>Start a session</Link>
      </div>

      <div className="mt-10 space-y-4">
        <DemoDataBanner isDemo={demoSession.isDemo} />
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Stage"
            value={stage}
            onChange={(value) => {
              setPlaying(false);
              setStage(value);
            }}
            options={stages.map((value) => ({ value, label: SNAPSHOT_LABEL[value] }))}
          />
          <Button
            onClick={() => {
              if (!playing) setStage(stages[0]);
              setPlaying(!playing);
            }}
          >
            {playing ? "Stop" : "Play the session"}
          </Button>
        </div>
        <p aria-live="polite" className="max-w-3xl text-[1.25rem] font-light text-ink-bright">
          {headline(demoSession, analyze(demoSession, stage))}
        </p>
        <Threads session={demoSession} stage={stage} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Link href={sessionHref(demoSession, "analysis")} className={buttonClass("secondary")}>Open the full analysis</Link>
        <p className="max-w-xl text-sm text-muted">
          This is a prototype. The demo uses a hand-written, fictional team and runs entirely in your browser.
        </p>
      </div>
    </section>
  );
}
