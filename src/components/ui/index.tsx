// Shared design-system pieces. Lead-owned: ask before changing.
import { Bot, Check, Lock, Sparkles, User } from "lucide-react";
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
    variant === "primary" && "border-ink bg-ink text-surface hover:bg-muted",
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
        tone === "ai" && "border-ink bg-ink text-surface",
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
  const Icon = origin === "human" ? User : origin === "ai_assisted" ? Sparkles : Bot;
  return (
    <Tag tone={origin === "human" ? "neutral" : "ai"}>
      <Icon aria-hidden className="mr-1 inline size-4 align-text-bottom" />
      {ORIGIN_LABEL[origin]}
    </Tag>
  );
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
            option.value === value ? "bg-ink text-surface" : "text-ink hover:bg-wash",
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

const STAGE_HINT: Record<SessionStage, string> = {
  independent: "Write alone",
  exploration: "Share and group",
  refinement: "Refine together",
  analysis: "See what changed",
  intervention: "Revisit lost ideas",
  synthesis: "Wrap up",
};

/** The workflow steps in order, as a stepper. Locked steps stay clickable so the caller can explain why. */
export function StageBar({ current, onSelect, locked = [] }: {
  current: SessionStage;
  onSelect: (stage: SessionStage) => void;
  locked?: SessionStage[];
}) {
  const currentIndex = SESSION_STAGES.indexOf(current);
  return (
    <ol aria-label="Session stage" className="flex items-start overflow-x-auto pb-1">
      {SESSION_STAGES.map((stage, index) => {
        const done = index < currentIndex;
        const isCurrent = stage === current;
        const isLocked = locked.includes(stage);
        return (
          <li key={stage} className="flex shrink-0 items-start">
            {index > 0 && <span aria-hidden className={cx("mt-4 h-0.5 w-4 sm:w-6", done || isCurrent ? "bg-ink" : "bg-line")} />}
            <button
              type="button"
              aria-current={isCurrent ? "step" : undefined}
              title={isLocked ? "Independent thinking has ended and can't be reopened." : undefined}
              onClick={() => onSelect(stage)}
              className="flex min-h-11 items-start gap-2 text-left"
            >
              <span
                aria-hidden
                className={cx(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
                  isCurrent ? "border-coral bg-coral text-surface" : done ? "border-ink bg-ink text-surface" : "border-line bg-surface text-muted",
                  isLocked && !isCurrent && "text-muted",
                )}
              >
                {isLocked ? <Lock className="size-4" /> : done ? <Check className="size-4" /> : index + 1}
              </span>
              <span className="block pr-1">
                <span className={cx("block text-sm", isCurrent ? "font-extrabold text-ink" : "font-semibold text-muted")}>
                  {index + 1}. {STAGE_LABEL[stage]}
                </span>
                <span className="block text-xs text-muted">{STAGE_HINT[stage]}</span>
              </span>
            </button>
          </li>
        );
      })}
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
