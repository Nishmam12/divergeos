import type { Metadata } from "next";
import { PlannedScreen } from "@/components/shell/PlannedScreen";

export const metadata: Metadata = { title: "Analysis" };

export default function Page() {
  return <PlannedScreen title="Analysis" task="DV-03" />;
}
