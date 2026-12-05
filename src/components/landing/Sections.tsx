// The field guide under the landing hero. Static and server-rendered. Copy is qualitative on purpose:
// no research statistics until DV-10 has read each source (see docs/claims.md).
import { ArrowUpRight, Globe, LayoutGrid, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { percent } from "@/components/analysis/model";
import { BrandMark } from "@/components/shell/BrandMark";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { DemoDataBanner, buttonClass } from "@/components/ui";
import { demoSession } from "@/data/demo";
import { analyze } from "@/lib/metrics";
import { sessionHref } from "@/lib/routes";
import { ThreadsHero } from "./ThreadsHero";

function Guide({ index, title, wide, id, children }: {
  index: string;
  title: string;
  wide?: boolean;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`guide ${wide ? "guide-wide" : ""}`}>
      <div className="guide-rail">
        <span aria-hidden className="guide-index">{index}</span>
        <h2>{title}</h2>
      </div>
      <div className="guide-body">{children}</div>
    </section>
  );
}

const PROBLEM = [
  ["Rewrites can quietly pull ideas together.", "When an AI tool tidies up an idea, it can reach for a more common version of it. Each edit looks harmless on its own."],
  ["Nobody records what disappeared.", "Merged and dropped ideas leave no trace in the final document."],
  ["Convergence isn't always wrong.", "Teams have to choose. The risk is converging without noticing, so DivergeOS measures it instead of assuming it."],
];

const METHOD = [
  ["1 · Independent", ["Everyone writes alone", "Others' ideas stay hidden"]],
  ["2–3 · Explore and refine", ["Share, group and merge", "Preview an AI rewrite first", "Every move is recorded"]],
  ["4 · Analysis", ["Idea map by stage", "Directions no longer represented", "Set aside on purpose"]],
  ["5–6 · Bring it back", ["Interventions", "Printable final report"]],
] as const;

const FEATURES = [
  ["Independent-first capture", "Ideas are private until everyone has submitted."],
  ["Lineage for every idea", "Trace any idea back to the ideas it came from, and see whether a person or an AI changed it."],
  ["Idea map with an AI default zone", "Watch ideas drift toward a generic answer, stage by stage."],
  ["Convergence attribution", "See which kinds of change moved ideas into the dominant direction: edits, AI rewrites, merges or discussion."],
  ["Diversity Guard", "Preview what an AI rewrite would do to the set of ideas, next to a more divergent alternative."],
  ["Interventions", "Suggested ways to revisit a lost direction, which you can accept, run and see reflected in the analysis."],
];

const USES = [
  ["Student project teams", "Check that the chosen idea wasn't just the first one to survive the edits."],
  ["Product and design teams", "Keep early alternatives visible while the roadmap takes shape."],
  ["Research groups", "Record how a research question narrowed, and what was set aside on purpose."],
  ["Workshop facilitators", "Run a clean independent round, then show the group what the discussion changed."],
];

function Rows({ items }: { items: string[][] }) {
  return (
    <dl className="guide-rows">
      {items.map(([term, detail]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export function FieldGuide() {
  const start = analyze(demoSession, "baseline");
  const end = analyze(demoSession, demoSession.snapshotStage);
  const of = (kept: number | undefined, total: number | undefined) => (kept === undefined ? "—" : `${kept} of ${total}`);
  const share = (value: number | null) => (value === null ? "—" : percent(value));
  const numbers = [
    ["Starting directions represented", of(start.directions?.represented, start.directions?.total), of(end.directions?.represented, end.directions?.total)],
    ["Share in the largest direction", share(start.topClusterShare), share(end.topClusterShare)],
    ["Starting ideas retained", of(start.retention?.retained, start.retention?.total), of(end.retention?.retained, end.retention?.total)],
    ["Ideas inside the AI default zone", share(start.aiOverlap), share(end.aiOverlap)],
  ];

  return (
    <div className="field-guide">
      <header className="guide-intro">
        <p className="kicker">A tool for teams that brainstorm with AI</p>
        <p className="display">DivergeOS</p>
        <p className="guide-lead">
          When a team refines its ideas with the same AI tools, those ideas can drift toward each other, and the unusual ones
          can quietly drop out. DivergeOS records how each idea changes, shows where the team narrowed and what disappeared,
          and suggests ways back to it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={sessionHref(demoSession)} className={buttonClass("primary")}>Try the demo session</Link>
          <Link href="/app/" className={buttonClass("secondary")}>Sessions</Link>
        </div>
      </header>

      <Guide index="01" id="problem" title="Good brainstorms can end up narrower than they started">
        <ul className="guide-list">
          {PROBLEM.map(([lead, body]) => (
            <li key={lead}>
              <strong>{lead}</strong> {body}
            </li>
          ))}
        </ul>
      </Guide>

      <Guide index="02" id="method" title="How a session runs" wide>
        <p>Six stages, in order. Each one records what the team did, so the analysis can trace every idea back to the person who wrote it.</p>
        <div className="specimen on-cream">
          {METHOD.map(([title, points]) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Guide>

      <Guide index="03" title="The demo, in numbers">
        <DemoDataBanner isDemo={demoSession.isDemo} />
        <div className="panel-surface overflow-x-auto p-2">
          <table className="data-table">
            <thead>
              <tr><th scope="col">Indicator</th><th scope="col">Independent</th><th scope="col">Final</th></tr>
            </thead>
            <tbody>
              {numbers.map(([label, before, after]) => (
                <tr key={label}><th scope="row">{label}</th><td>{before}</td><td>{after}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Guide>

      <Guide index="04" title="Where did they go?" wide>
        <ThreadsHero />
      </Guide>

      <Guide index="05" title="What it gives a team">
        <Rows items={FEATURES} />
        <p className="text-sm">
          Team level only: DivergeOS has no per-person creativity scores, rankings or leaderboards. Spread between ideas is a
          signal to look at, not a measure of quality. In this prototype these features run on hand-written demo data; live
          analysis arrives in the build phase.
        </p>
      </Guide>

      <Guide index="06" title="Who it's for">
        <Rows items={USES} />
      </Guide>

      <Guide index="07" title="Links">
        <ul className="trail">
          {[
            { href: sessionHref(demoSession), Icon: Globe, label: "Demo", detail: "The sample session" },
            { href: "/app/", Icon: LayoutGrid, label: "Sessions", detail: "Your own sessions" },
            { href: sessionHref(demoSession, "report"), Icon: Users, label: "Team", detail: "Built for Aethermind 2026" },
          ].map(({ href, Icon, label, detail }) => (
            <li key={label}>
              <Link href={href}>
                <Icon aria-hidden />
                <span>{label}</span>
                <span>{detail}</span>
                <ArrowUpRight aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </Guide>

      <footer className="guide-foot">
        <span className="flex items-center gap-2.5 text-ink-bright">
          <BrandMark />
          DivergeOS
        </span>
        <p className="text-sm text-muted">Round 1 prototype · all data on this site is illustrative</p>
        <ThemeToggle />
      </footer>
    </div>
  );
}
