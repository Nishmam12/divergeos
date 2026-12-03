import type { Metadata } from "next";
import Link from "next/link";
import { PlannedScreen } from "@/components/shell/PlannedScreen";
import { buttonClass } from "@/components/ui";
import { demoSession } from "@/data/demo";
import { sessionHref } from "@/lib/routes";

export const metadata: Metadata = { title: "Sessions" };

export default function Page() {
  return (
    <div className="space-y-4">
      <PlannedScreen title="Sessions" task="DV-05" />
      <Link href={sessionHref(demoSession)} className={buttonClass("primary")}>Open the demo session</Link>
    </div>
  );
}
