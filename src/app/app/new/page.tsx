import type { Metadata } from "next";
import { NewSessionForm } from "@/components/dashboard/NewSessionForm";

export const metadata: Metadata = { title: "New session" };

export default function Page() {
  return (
    <div className="grid min-h-[70vh] items-center gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <p className="kicker">New session</p>
        <h1 className="page-title max-w-[11ch]">Start with what people think alone.</h1>
        <p className="mt-4 max-w-xl text-prose">
          Everyone writes ideas on their own first. Nobody sees anyone else&apos;s until independent thinking ends.
        </p>
      </div>
      <div className="min-w-0 lg:col-span-5">
        <NewSessionForm />
      </div>
    </div>
  );
}
