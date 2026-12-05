"use client";

// On the landing page: the demo session's own ideas, followed through the stages.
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
const start = analyze(demoSession, "baseline");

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
    <div>
      <p>{start.activeCount} ideas went in. Follow each one through the stages.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href={sessionHref(demoSession)} className={buttonClass("primary")}>Explore the demo</Link>
        <Link href="/app/new/" className={buttonClass("secondary")}>Start a session</Link>
      </div>

      <div className="mt-6 space-y-4">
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
    </div>
  );
}
