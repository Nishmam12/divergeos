// Static, server-rendered sections of the landing page. Copy is qualitative on purpose:
// no research statistics until DV-10 has read each source (see docs/claims.md).
import { BrandMark } from "@/components/shell/BrandMark";
import Link from "next/link";
import { buttonClass } from "@/components/ui";
import { demoSession } from "@/data/demo";
import { sessionHref } from "@/lib/routes";
import { ThemeToggle } from "@/components/shell/ThemeToggle";

const container = "mx-auto max-w-6xl px-4";

export function LandingHeader() {
  return (
    <header className="border-b border-line-soft bg-header">
      <nav aria-label="Main" className={`${container} flex items-center gap-1 py-2 sm:gap-2`}>
        <Link href="/" className="mr-auto flex items-center gap-2 text-lg text-ink-bright sm:gap-2.5">
          <BrandMark />
          DivergeOS
        </Link>
        <ThemeToggle />
        <Link href="/app/" className={buttonClass("quiet", "max-sm:px-2")}>Sessions</Link>
        <Link href={sessionHref(demoSession)} className={buttonClass("secondary")}>Demo</Link>
      </nav>
    </header>
  );
}

const PROBLEM = [
  {
    title: "Rewrites can quietly pull ideas together",
    body: "When an AI tool tidies up an idea, it can reach for a more common version of it. Each edit looks harmless on its own.",
  },
  {
    title: "Nobody records what disappeared",
    body: "Merged and dropped ideas leave no trace in the final document, so the team can't see the options it gave up.",
  },
  {
    title: "Convergence isn't always wrong",
    body: "Teams have to choose. The risk is converging without noticing, so DivergeOS measures it instead of assuming it.",
  },
];

const section = `${container} grid gap-x-10 gap-y-5 border-t border-line-strong py-12 sm:py-16 lg:grid-cols-[20rem_1fr]`;
const heading = "text-[1.625rem] sm:text-[2.5rem] sm:leading-tight";

export function Problem() {
  return (
    <section aria-labelledby="problem-heading" className={section}>
      <h2 id="problem-heading" className={heading}>Good brainstorms can end up narrower than they started</h2>
      <ul className="divide-y divide-line">
        {PROBLEM.map((item) => (
          <li key={item.title} className="py-4 first:pt-0">
            <h3 className="text-[1.25rem]">{item.title}</h3>
            <p className="mt-1 max-w-2xl text-muted">{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const STEPS = [
  {
    title: "Independent",
    body: "Everyone writes their own ideas first. Teammates' ideas stay hidden until the stage ends, so nobody anchors on the first suggestion.",
  },
  {
    title: "Collaborative",
    body: "The team explores, merges and refines, with or without AI. Every change is recorded, along with whether a person or an AI made it.",
  },
  {
    title: "Analysis",
    body: "See how the set of ideas changed, which directions were lost, and what to try to bring them back.",
  },
];

export function Workflow() {
  return (
    <section aria-labelledby="workflow-heading" className={section}>
      <h2 id="workflow-heading" className={heading}>How a session works</h2>
      <ol className="divide-y divide-line">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-5 py-4 first:pt-0">
            <span aria-hidden className="w-8 shrink-0 text-[2.5rem] font-light leading-none text-lichen">{index + 1}</span>
            <div className="min-w-0">
              <h3 className="text-[1.25rem]">{step.title}</h3>
              <p className="mt-1 max-w-2xl text-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const FEATURES = [
  { title: "Independent-first capture", body: "Ideas are private until everyone has submitted." },
  { title: "Lineage for every idea", body: "Trace any idea back to the ideas it came from, and see whether a person or an AI changed it." },
  { title: "Idea map with an AI default zone", body: "Watch ideas drift toward a generic answer, stage by stage." },
  { title: "Convergence attribution", body: "See which kinds of change moved ideas into the dominant direction: edits, AI rewrites, merges or discussion." },
  { title: "Diversity Guard", body: "Preview what an AI rewrite would do to the set of ideas, next to a more divergent alternative." },
  { title: "Interventions", body: "Suggested ways to revisit a lost direction, which you can accept, run and see reflected in the analysis." },
];

export function Features() {
  return (
    <section aria-labelledby="features-heading" className={section}>
      <h2 id="features-heading" className={heading}>What it gives a team</h2>
      <div>
        <dl className="divide-y divide-line">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="grid gap-x-6 py-3 first:pt-0 sm:grid-cols-[16rem_1fr]">
              <dt className="font-medium">{feature.title}</dt>
              <dd className="text-muted">{feature.body}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-2xl rounded-md border border-line-soft bg-wash px-3.5 py-2.5 text-sm">
          Team level only: DivergeOS has no per-person creativity scores, rankings or leaderboards. Spread between ideas is a
          signal to look at, not a measure of quality. In this prototype these features run on hand-written demo data; live
          analysis arrives in the build phase.
        </p>
      </div>
    </section>
  );
}

const USES = [
  { title: "Student project teams", body: "Check that the chosen idea wasn't just the first one to survive the edits." },
  { title: "Product and design teams", body: "Keep early alternatives visible while the roadmap takes shape." },
  { title: "Research groups", body: "Record how a research question narrowed, and what was set aside on purpose." },
  { title: "Workshop facilitators", body: "Run a clean independent round, then show the group what the discussion changed." },
];

export function UseCases() {
  return (
    <section aria-labelledby="uses-heading" className={section}>
      <h2 id="uses-heading" className={heading}>Who it&apos;s for</h2>
      <dl className="divide-y divide-line">
        {USES.map((use) => (
          <div key={use.title} className="grid gap-x-6 py-3 first:pt-0 sm:grid-cols-[16rem_1fr]">
            <dt className="font-medium">{use.title}</dt>
            <dd className="text-muted">{use.body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-heading" className="on-cream">
      <div className={`${container} flex flex-wrap items-center justify-between gap-4 py-10`}>
        <h2 id="cta-heading" className="max-w-xl text-[1.625rem]">See it on a fictional team before you try your own.</h2>
        <Link href={sessionHref(demoSession)} className={buttonClass("primary")}>Open the demo session</Link>
      </div>
    </section>
  );
}
