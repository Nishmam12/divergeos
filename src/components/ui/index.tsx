// Shared design-system pieces. Lead-owned: ask before changing.
import { Bot, Check, Inbox, Lock, Sparkles, User } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { SESSION_STAGES, type OriginType, type SessionStage, type SnapshotStage } from "@/types";

export * from "./cluster";

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

type ButtonVariant = "primary" | "secondary" | "quiet";

/** Use on a `<Link>` that should look like a button. */
export const buttonClass = (variant: ButtonVariant = "secondary", className?: string) =>
  cx(
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-pill border px-4 text-sm transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50",
    variant === "primary" && "lit border-ink hover:brightness-95",
    variant === "secondary" && "border-line-strong bg-overlay text-ink hover:bg-overlay-hover",
    variant === "quiet" && "border-transparent text-ink hover:bg-overlay-hover",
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
    <section className={cx("panel-surface min-w-0 p-4 sm:p-5 print:p-3", className)}>
      {(title || action) && (
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-lg text-ink-bright">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Tag({ tone = "neutral", children }: {
  tone?: "neutral" | "accent" | "coral" | "ai" | "human" | "assisted";
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-pill border px-2 py-0.5 text-[13px] leading-4",
        tone === "neutral" && "border-line-strong bg-overlay text-muted",
        tone === "accent" && "border-edge-lichen bg-tint-lichen text-lichen",
        tone === "coral" && "border-dashed border-edge-coral bg-tint-coral text-coral",
        tone === "ai" && "border-heather bg-heather text-surface",
        tone === "human" && "border-edge-fern bg-tint-fern text-fern",
        tone === "assisted" && "border-edge-heather bg-tint-heather text-heather",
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
    <Tag tone={origin === "human" ? "human" : origin === "ai_assisted" ? "assisted" : "ai"}>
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
    <div role="group" aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-pill border border-line-soft bg-inset p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cx(
            "min-h-9 shrink-0 rounded-pill px-2.5 text-sm focus-visible:-outline-offset-2 sm:px-3.5",
            option.value === value ? "lit font-medium" : "text-muted hover:bg-overlay-hover hover:text-ink",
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
    <div className="rounded-lg border border-dashed border-line-strong px-4 py-10 text-center">
      <span aria-hidden className="on-cream mx-auto mb-3 flex size-11 items-center justify-center rounded-md">
        <Inbox className="size-5" />
      </span>
      <h2 className="text-lg">{title}</h2>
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
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-md border border-line-soft bg-wash px-3.5 py-2.5">
      {isDemo && <Tag tone="accent">Sample data</Tag>}
      <p className="min-w-60 flex-1 text-sm text-ink">
        <strong className="font-medium text-ink-bright">{isDemo ? "Illustrative demo data." : "Prototype analysis."}</strong>{" "}
        {isDemo
          ? "Clusters, map positions and spread values are hand-written."
          : "Counts use only the groups recorded in this session. No AI or semantic analysis runs yet."}{" "}
        Live analysis arrives in the build phase.
      </p>
    </div>
  );
}

export function MetricTile({ label, value, detail, meter }: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  /** 0 to 1: draws a bar under the detail. Decorative, the value above says the same. */
  meter?: number | null;
}) {
  return (
    <div className="panel-surface px-4 py-3.5">
      <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1 text-[1.75rem] font-medium leading-tight tracking-tight text-ink-bright tabular-nums">{value}</p>
      {detail && <p className="mt-1 text-sm text-muted">{detail}</p>}
      {typeof meter === "number" && (
        <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-pill bg-line-soft">
          <div className="h-full rounded-pill bg-linear-to-r from-lichen to-fern" style={{ width: `${Math.round(meter * 100)}%` }} />
        </div>
      )}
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
    <ol aria-label="Session stage" className="panel-surface flex items-stretch gap-1 overflow-x-auto p-1.5">
      {SESSION_STAGES.map((stage, index) => {
        const done = index < currentIndex;
        const isCurrent = stage === current;
        const isLocked = locked.includes(stage);
        return (
          <li key={stage} className="flex shrink-0 grow">
            <button
              type="button"
              aria-current={isCurrent ? "step" : undefined}
              title={isLocked ? "Independent thinking has ended and can't be reopened." : undefined}
              onClick={() => onSelect(stage)}
              className={cx(
                "flex min-h-12 w-full items-center gap-2.5 rounded-md py-1.5 pr-3 pl-2 text-left focus-visible:-outline-offset-2",
                isCurrent ? "lit" : "bg-overlay hover:bg-overlay-hover",
              )}
            >
              <span
                aria-hidden
                className={cx(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs",
                  isCurrent ? "border-current" : done && !isLocked ? "border-edge-fern bg-tint-fern text-fern" : "border-line-strong text-muted",
                )}
              >
                {isLocked ? <Lock className="size-4" /> : done ? <Check className="size-4" /> : String(index + 1).padStart(2, "0")}
              </span>
              <span className="block">
                <span className={cx("block text-sm", isCurrent ? "font-medium" : "text-ink")}>
                  {index + 1}. {STAGE_LABEL[stage]}
                </span>
                <span className={cx("block text-xs", isCurrent ? "opacity-80" : "text-muted")}>{STAGE_HINT[stage]}</span>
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
    <label className="block text-sm">
      {label}
      <span className="mt-1 block font-normal">{children}</span>
      {hint && <span className="mt-1 block font-normal text-muted">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-md border border-line-strong bg-wash px-3 py-2 text-base text-ink sm:text-sm focus:border-ink";
