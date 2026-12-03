// Shared design-system pieces. Lead-owned: ask before changing.
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { SESSION_STAGES, type OriginType, type SessionStage, type SnapshotStage } from "@/types";

export * from "./cluster";

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

type ButtonVariant = "primary" | "secondary" | "quiet";

/** Use on a `<Link>` that should look like a button. */
export const buttonClass = (variant: ButtonVariant = "secondary", className?: string) =>
  cx(
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border-2 px-4 text-sm font-semibold",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variant === "primary" && "border-ink bg-ink text-white hover:bg-muted",
    variant === "secondary" && "border-ink bg-surface text-ink hover:bg-wash",
    variant === "quiet" && "border-transparent text-ink underline-offset-4 hover:underline",
    className,
  );

export function Button({
  variant,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type="button" className={buttonClass(variant, className)} {...props} />;
}

export function Panel({ title, action, children, className }: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("border-t-2 border-ink pt-3", className)}>
      {(title || action) && (
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-lg font-semibold">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Tag({ tone = "neutral", children }: {
  tone?: "neutral" | "accent" | "coral" | "ai";
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-xs font-semibold",
        tone === "neutral" && "border-transparent bg-wash text-muted",
        tone === "accent" && "border-ink bg-surface text-ink",
        tone === "coral" && "border-dashed border-ink bg-surface text-ink",
        tone === "ai" && "border-ink bg-ink text-white",
      )}
    >
      {children}
    </span>
  );
}

export const ORIGIN_LABEL: Record<OriginType, string> = {
  human: "Human",
  ai_assisted: "AI-assisted",
  ai_generated: "AI-generated",
};

/** Every idea shows where it came from. */
export function OriginTag({ origin }: { origin: OriginType }) {
  return <Tag tone={origin === "human" ? "neutral" : "ai"}>{ORIGIN_LABEL[origin]}</Tag>;
}

export function Segmented<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1 rounded-md border-2 border-ink bg-surface p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cx(
            "min-h-9 rounded-sm px-2 text-sm font-semibold sm:px-3",
            option.value === value ? "bg-ink text-white" : "text-ink hover:bg-wash",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ title, children, action }: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-md border-2 border-dashed border-line px-4 py-10 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{children}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

/** Points on the idea timeline. */
export const SNAPSHOT_LABEL: Record<SnapshotStage, string> = {
  baseline: "Independent",
  explored: "Explored",
  refined: "AI-refined",
  final: "Final",
  post_intervention: "After intervention",
};

/** Required on every analysis view. Pass `session.isDemo` so the wording matches the data. */
export function DemoDataBanner({ isDemo = true }: { isDemo?: boolean }) {
  return (
    <p className="border-l-4 border-ink bg-wash px-3 py-2 text-sm text-ink">
      <strong>{isDemo ? "Illustrative demo data." : "Prototype analysis."}</strong>{" "}
      {isDemo
        ? "Clusters, map positions and spread values are hand-written."
        : "Counts use only the groups recorded in this session. No AI or semantic analysis runs yet."}{" "}
      Live analysis arrives in the build phase.
    </p>
  );
}

export function MetricTile({ label, value, detail }: { label: string; value: ReactNode; detail?: ReactNode }) {
  return (
    <div className="border-t-2 border-ink pt-2">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-[2.5rem] font-extrabold leading-tight">{value}</p>
      {detail && <p className="mt-1 text-sm text-muted">{detail}</p>}
    </div>
  );
}

export const STAGE_LABEL: Record<SessionStage, string> = {
  independent: "Independent thinking",
  exploration: "Exploration",
  refinement: "AI refinement",
  analysis: "Analysis",
  intervention: "Intervention",
  synthesis: "Synthesis",
};

/** The workflow steps in order. They are a real sequence, so they are numbered. */
export function StageBar({ current, onSelect }: { current: SessionStage; onSelect: (stage: SessionStage) => void }) {
  return (
    <ol aria-label="Session stage" className="flex flex-wrap gap-1">
      {SESSION_STAGES.map((stage, index) => (
        <li key={stage}>
          <button
            type="button"
            aria-current={stage === current ? "step" : undefined}
            onClick={() => onSelect(stage)}
            className={cx(
              "min-h-9 border-b-[6px] px-2 text-sm font-semibold",
              stage === current ? "border-ink text-ink" : "border-line text-muted hover:text-ink",
            )}
          >
            {index + 1}. {STAGE_LABEL[stage]}
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Wraps one input, select or textarea with its label. */
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <span className="mt-1 block font-normal">{children}</span>
      {hint && <span className="mt-1 block font-normal text-muted">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-md border-2 border-line bg-surface px-3 py-2 text-base sm:text-sm focus:border-ink";
