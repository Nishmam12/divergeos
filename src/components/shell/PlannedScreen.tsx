import { EmptyState } from "@/components/ui";

/** Placeholder until the owning task builds the screen. */
export function PlannedScreen({ title, task }: { title: string; task: string }) {
  return <EmptyState title={title}>This screen is being built (task {task}).</EmptyState>;
}
