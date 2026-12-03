import type { Metadata } from "next";
import { PlannedScreen } from "@/components/shell/PlannedScreen";

export const metadata: Metadata = { title: "Workspace" };

export default function Page() {
  return <PlannedScreen title="Workspace" task="DV-06" />;
}
