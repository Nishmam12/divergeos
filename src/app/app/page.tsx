import type { Metadata } from "next";
import Link from "next/link";
import { SampleAnalytics } from "@/components/dashboard/SampleAnalytics";
import { SessionList } from "@/components/dashboard/SessionList";
import { TeamActivity } from "@/components/dashboard/TeamActivity";
import { buttonClass } from "@/components/ui";
import { demoSession } from "@/data/demo";
import { sessionHref } from "@/lib/routes";

export const metadata: Metadata = { title: "Sessions" };

export default function Page() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Your sessions</p>
          <h1 className="page-title">Sessions</h1>
          <p className="mt-3 max-w-xl text-prose">Sessions are saved only in this browser. The demo session is always here and can be reset.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/app/new/" className={buttonClass("primary")}>New session</Link>
          <Link href={sessionHref(demoSession)} className={buttonClass("secondary")}>Open the demo session</Link>
        </div>
      </div>
      <SessionList />
      <TeamActivity />
      <SampleAnalytics />
    </div>
  );
}
