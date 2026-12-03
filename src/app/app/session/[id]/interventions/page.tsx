import type { Metadata } from "next";
import { InterventionsView } from "@/components/interventions/InterventionsView";

export const metadata: Metadata = { title: "Interventions" };

export default function Page() {
  return <InterventionsView />;
}
