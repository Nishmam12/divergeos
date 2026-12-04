import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

/** The one thing to do now. Used wherever a screen needs to point the user onward; keep `children` to one sentence. */
export function NextStep({ children, action, className = "" }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <section
      aria-label="Next step"
      role="region"
      className={`no-print flex flex-wrap items-center gap-3 rounded-md border-2 border-coral bg-surface px-3 py-2.5 text-sm ${className}`}
    >
      <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-coral text-surface">
        <ArrowRight className="size-4" />
      </span>
      <p className="min-w-0 flex-1">
        <strong>Next step:</strong> {children}
      </p>
      {action}
    </section>
  );
}
