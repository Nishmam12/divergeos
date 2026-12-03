"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button, buttonClass } from "@/components/ui";
import { demoSession } from "@/data/demo";
import { sessionHref } from "@/lib/routes";
import { useAppStore } from "@/store";

export function AppHeader() {
  const hydrated = useAppStore((s) => s.hydrated);
  const resetDemo = useAppStore((s) => s.resetDemo);

  return (
    <header className="no-print border-b border-line bg-surface">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 px-4 py-2">
        <Link href="/" className="mr-3 font-serif text-lg font-semibold">DivergeOS</Link>
        <Link href="/app/" className={buttonClass("quiet", "max-sm:px-2")}>Sessions</Link>
        <Link href="/app/new/" className={buttonClass("quiet", "max-sm:px-2")}>New session</Link>
        <Link href={sessionHref(demoSession)} className={buttonClass("quiet", "max-sm:px-2")}>Demo</Link>
        <Button variant="quiet" className="ml-auto" disabled={!hydrated} onClick={resetDemo}>
          <RotateCcw aria-hidden className="size-4" />
          Reset demo
        </Button>
      </nav>
    </header>
  );
}
