// Sample figures from the demo session, computed by `@/lib/metrics`. Nothing is typed by hand.
import Link from "next/link";
import { percent } from "@/components/analysis/model";
import { DemoDataBanner, MetricTile, Panel, SNAPSHOT_LABEL, buttonClass } from "@/components/ui";
import { demoSession } from "@/data/demo";
import { analyze } from "@/lib/metrics";
import { sessionHref } from "@/lib/routes";

export function SampleAnalytics() {
  const start = analyze(demoSession, "baseline");
  const end = analyze(demoSession, "final");
  const share = (n: number | null) => (n === null ? "—" : percent(n));

  return (
    <Panel
      title="Sample analytics"
      action={<Link href={sessionHref(demoSession, "analysis")} className={buttonClass("secondary")}>Open the full analysis</Link>}
    >
      <div className="space-y-4">
        <DemoDataBanner isDemo={demoSession.isDemo} />
        <p className="text-sm text-muted">
          What the analysis shows for the demo session, comparing the {SNAPSHOT_LABEL.baseline.toLowerCase()} stage with the{" "}
          {SNAPSHOT_LABEL.final.toLowerCase()} stage. In your own sessions, direction counts appear once ideas are grouped into themes. The map, AI default zone and interventions are demo-only in this prototype.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {end.directions && (
            <MetricTile
              label="Starting directions represented"
              value={`${end.directions.represented} of ${end.directions.total}`}
              detail={start.directions && `${start.directions.represented} of ${start.directions.total} at the independent stage`}
            />
          )}
          <MetricTile
            label="Share held by the largest direction"
            value={share(end.topClusterShare)}
            detail={`${share(start.topClusterShare)} at the independent stage`}
          />
          <MetricTile
            label="Ideas inside the AI default zone"
            value={share(end.aiOverlap)}
            detail={`${share(start.aiOverlap)} at the independent stage. The zone is hand-written.`}
          />
        </div>
      </div>
    </Panel>
  );
}
