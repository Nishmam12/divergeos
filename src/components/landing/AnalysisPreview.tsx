// Static preview of the analysis view for the landing page. Every figure is computed
// from the demo fixture by `@/lib/metrics`; nothing here is typed by hand.
import Link from "next/link";
import { IdeaMap } from "@/components/analysis/IdeaMap";
import { DemoDataBanner, buttonClass } from "@/components/ui";
import { demoSession } from "@/data/demo";
import { analyze } from "@/lib/metrics";
import { sessionHref } from "@/lib/routes";

export function AnalysisPreview() {
  const start = analyze(demoSession, "baseline");
  const end = analyze(demoSession, "final");
  const lost = end.gapIdeaIds.flatMap((id) => demoSession.ideas.find((idea) => idea.id === id)?.title ?? []);

  return (
    <section aria-labelledby="preview-heading" className="border-y border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:py-16 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 id="preview-heading" className="text-2xl font-semibold sm:text-3xl">
            See where the team converged, and what dropped out
          </h2>
          <p className="mt-3 text-muted">
            This is the demo session at its final stage. The grey zone marks hand-written examples of a generic AI answer.
            Ideas that drifted into it are easy to spot; so are the starting directions that no longer have an idea.
          </p>
          {start.directions && end.directions && (
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-line p-3">
                <dt className="text-sm text-muted">Starting directions represented, independent stage</dt>
                <dd className="mt-1 font-serif text-2xl font-semibold">
                  {start.directions.represented} of {start.directions.total}
                </dd>
              </div>
              <div className="rounded-lg border border-line p-3">
                <dt className="text-sm text-muted">Starting directions represented, final stage</dt>
                <dd className="mt-1 font-serif text-2xl font-semibold">
                  {end.directions.represented} of {end.directions.total}
                </dd>
              </div>
            </dl>
          )}
          {lost.length > 0 && (
            <p className="mt-4 text-sm">
              <span className="font-medium">No longer represented:</span> {lost.join("; ")}.
            </p>
          )}
          <Link href={sessionHref(demoSession, "analysis")} className={buttonClass("secondary", "mt-6")}>
            Open the full analysis
          </Link>
        </div>
        <div className="space-y-3">
          <DemoDataBanner isDemo={demoSession.isDemo} />
          <IdeaMap session={demoSession} stage="final" />
        </div>
      </div>
    </section>
  );
}
