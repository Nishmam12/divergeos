// Shared design-system pieces. Lead-owned: ask before changing.
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { SESSION_STAGES, type OriginType, type SessionStage, type SnapshotStage } from "@/types";

export * from "./cluster";

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

type ButtonVariant = "primary" | "secondary" | "quiet";

/** Use on a `<Link>` that should look like a button. */
export const buttonClass = (variant: ButtonVariant = "secondary", className?: string) =>
  cx(
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border px-4 text-sm font-medium",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variant === "primary" && "border-accent bg-accent text-white hover:brightness-90",
    variant === "secondary" && "border-line bg-surface text-ink hover:border-ink",
    variant === "quiet" && "border-transparent text-muted hover:text-ink",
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
    <section className={cx("rounded-lg border border-line bg-surface p-4 sm:p-5", className)}>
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
  tone?: "neutral" | "accent" | "coral";
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs font-medium",
        tone === "neutral" && "bg-paper text-muted",
        tone === "accent" && "bg-accent-soft text-accent",
        tone === "coral" && "bg-coral-soft text-coral",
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
  return <Tag tone={origin === "human" ? "neutral" : "coral"}>{ORIGIN_LABEL[origin]}</Tag>;
}

export function Segmented<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1 rounded-md border border-line bg-surface p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cx(
            "min-h-9 rounded px-3 text-sm",
            option.value === value ? "bg-accent text-white" : "text-muted hover:text-ink",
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
    <div className="rounded-lg border border-dashed border-line px-4 py-10 text-center">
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
    <p className="rounded-md border border-line bg-coral-soft px-3 py-2 text-sm text-ink">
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
    <div className="rounded-lg border border-line bg-surface p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-serif text-3xl font-semibold">{value}</p>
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
              "min-h-9 rounded-md border px-3 text-sm",
              stage === current ? "border-accent bg-accent text-white" : "border-line bg-surface text-muted hover:text-ink",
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
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-base sm:text-sm focus:border-ink";
