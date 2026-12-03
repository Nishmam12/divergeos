import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-16">
      <h1 className="text-3xl sm:text-[2.5rem]">Page not found</h1>
      <p className="mt-3 text-muted">
        This address does not match a page. Sessions you create are saved only in the browser where you made them.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/app/" className={buttonClass("primary")}>Go to sessions</Link>
        <Link href="/" className={buttonClass("secondary")}>Home</Link>
      </div>
    </main>
  );
}
