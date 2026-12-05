"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Button, buttonClass } from "@/components/ui";
import { demoSession } from "@/data/demo";
import { sessionHref } from "@/lib/routes";
import { useAppStore } from "@/store";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

export function AppHeader() {
  const pathname = usePathname() ?? "";
  const hydrated = useAppStore((s) => s.hydrated);
  const resetDemo = useAppStore((s) => s.resetDemo);

  const demo = sessionHref(demoSession);
  const link = (href: string, label: string) => {
    const current = pathname.replace(/\/$/, "") === href.replace(/\/$/, "");
    return (
      <Link href={href} aria-current={current ? "page" : undefined} className={buttonClass(current ? "secondary" : "quiet", "max-sm:px-2")}>
        {label}
      </Link>
    );
  };

  return (
    <header className="no-print z-30 border-b border-line-soft bg-header shadow-[0_8px_22px_rgb(10_14_8/0.18)] sm:sticky sm:top-0">
      <nav aria-label="Main" className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-1 px-4 py-2.5 sm:px-7">
        <Link href="/" className="mr-3 flex items-center gap-2.5 text-lg text-ink-bright">
          <BrandMark />
          <span className="leading-tight">
            DivergeOS
            <span className="block text-[11.5px] text-muted max-sm:hidden">Round 1 prototype · sample data</span>
          </span>
        </Link>
        {link("/app/", "Sessions")}
        {link("/app/new/", "New session")}
        {link(demo, "Demo")}
        <div className="ml-auto flex items-center gap-1">
          {!pathname.startsWith("/app/session/local") && (
            <Button variant="quiet" disabled={!hydrated} onClick={resetDemo}>
              <RotateCcw aria-hidden className="size-4" />
              Reset demo
            </Button>
          )}
          <ThemeToggle iconOnly />
        </div>
      </nav>
    </header>
  );
}
