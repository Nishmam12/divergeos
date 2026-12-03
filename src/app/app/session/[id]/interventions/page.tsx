import type { Metadata } from "next";
import { PlannedScreen } from "@/components/shell/PlannedScreen";

export const metadata: Metadata = { title: "Interventions" };

export default function Page() {
  return <PlannedScreen title="Interventions" task="DV-07" />;
}
