import type { Metadata } from "next";
import { NewSessionForm } from "@/components/dashboard/NewSessionForm";

export const metadata: Metadata = { title: "New session" };

export default function Page() {
  return (
    <div>
      <h1 className="text-2xl font-semibold sm:text-3xl">New session</h1>
      <p className="mb-6 mt-1 max-w-2xl text-muted">
        Start with the problem. Everyone writes ideas on their own first, and the team sees them together afterwards.
      </p>
      <NewSessionForm />
    </div>
  );
}
