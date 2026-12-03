// Static, server-rendered sections of the landing page. Copy is qualitative on purpose:
// no research statistics until DV-10 has read each source (see docs/claims.md).
import Link from "next/link";
import { buttonClass } from "@/components/ui";
import { demoSession } from "@/data/demo";
import { sessionHref } from "@/lib/routes";

const container = "mx-auto max-w-6xl px-4";

export function LandingHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <nav aria-label="Main" className={`${container} flex items-center gap-2 py-2`}>
        <Link href="/" className="mr-auto font-serif text-lg font-semibold">DivergeOS</Link>
        <Link href="/app/" className={buttonClass("quiet")}>Sessions</Link>
        <Link href={sessionHref(demoSession)} className={buttonClass("secondary")}>Demo</Link>
      </nav>
    </header>
  );
}

export function Hero() {
  return (
    <section className={`${container} py-12 sm:py-20`}>
      <p className="text-sm font-medium text-accent">Think together. Don&apos;t think alike.</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">
        Your team&apos;s best idea might be the one everyone stopped thinking about.
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-muted">
        DivergeOS records the ideas people had on their own, tracks how they change during AI-assisted collaboration, and
        shows where the team converged, which directions disappeared and how to revisit them.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link href={sessionHref(demoSession)} className={buttonClass("primary")}>Explore the demo</Link>
        <Link href="/app/new/" className={buttonClass("secondary")}>Start a session</Link>
      </div>
      <p className="mt-4 max-w-2xl text-sm text-muted">
        This is a prototype. The demo uses a hand-written, fictional team and runs entirely in your browser.
      </p>
    </section>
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

export function Problem() {
  return (
    <section aria-labelledby="problem-heading" className={`${container} py-12 sm:py-16`}>
      <h2 id="problem-heading" className="max-w-2xl text-2xl font-semibold sm:text-3xl">
        Good brainstorms can end up narrower than they started
      </h2>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {PROBLEM.map((item) => (
          <li key={item.title} className="rounded-lg border border-line bg-surface p-5">
            <h3 className="text-lg font-semibold">{item.title}</h3>
            <p className="mt-2 text-muted">{item.body}</p>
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
    <section aria-labelledby="workflow-heading" className="border-t border-line">
      <div className={`${container} py-12 sm:py-16`}>
        <h2 id="workflow-heading" className="text-2xl font-semibold sm:text-3xl">How a session works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-lg border border-line bg-surface p-5">
              <p className="text-sm font-medium text-accent">Step {index + 1}</p>
              <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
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
    <section aria-labelledby="features-heading" className={`${container} py-12 sm:py-16`}>
      <h2 id="features-heading" className="text-2xl font-semibold sm:text-3xl">What it gives a team</h2>
      <ul className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <li key={feature.title} className="border-t border-ink pt-3">
            <h3 className="font-semibold">{feature.title}</h3>
            <p className="mt-1 text-muted">{feature.body}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-2xl text-sm text-muted">
        Team level only: DivergeOS has no per-person creativity scores, rankings or leaderboards. Spread between ideas is a
        signal to look at, not a measure of quality. In this prototype these features run on hand-written demo data; live
        analysis arrives in the build phase.
      </p>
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
    <section aria-labelledby="uses-heading" className="border-t border-line">
      <div className={`${container} py-12 sm:py-16`}>
        <h2 id="uses-heading" className="text-2xl font-semibold sm:text-3xl">Who it&apos;s for</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {USES.map((use) => (
            <li key={use.title} className="rounded-lg border border-line bg-surface p-5">
              <h3 className="text-lg font-semibold">{use.title}</h3>
              <p className="mt-2 text-muted">{use.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-heading" className="border-t border-line bg-surface">
      <div className={`${container} flex flex-wrap items-center justify-between gap-4 py-10`}>
        <h2 id="cta-heading" className="max-w-xl text-2xl font-semibold">See it on a fictional team before you try your own.</h2>
        <Link href={sessionHref(demoSession)} className={buttonClass("primary")}>Open the demo session</Link>
      </div>
    </section>
  );
}
