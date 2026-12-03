import type { Metadata } from "next";
import { PlannedScreen } from "@/components/shell/PlannedScreen";

export const metadata: Metadata = { title: "New session" };

export default function Page() {
  return <PlannedScreen title="New session" task="DV-05" />;
}
