import type { Metadata } from "next";
import { PlannedScreen } from "@/components/shell/PlannedScreen";

export const metadata: Metadata = { title: "Report" };

export default function Page() {
  return <PlannedScreen title="Report" task="DV-08" />;
}
