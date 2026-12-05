"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Field, buttonClass, inputClass } from "@/components/ui";
import { sessionHref } from "@/lib/routes";
import { useAppStore } from "@/store";
import { LIMITS, parseNewSession, type NewSessionField, type RawNewSession } from "./newSession";

const EMPTY: RawNewSession = {
  title: "",
  problemStatement: "",
  objective: "",
  duration: "",
  constraints: "",
  teamSize: "3",
};

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} role="alert" className="mt-1 text-sm text-coral">
      {message}
    </p>
  ) : null;
}

export function NewSessionForm() {
  const router = useRouter();
  const hydrated = useAppStore((s) => s.hydrated);
  const create = useAppStore((s) => s.create);
  const [values, setValues] = useState<RawNewSession>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<NewSessionField, string>>>({});
  const [creating, setCreating] = useState(false);

  const bind = (field: NewSessionField) => ({
    name: field,
    value: values[field],
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
    onChange: (event: { target: { value: string } }) => setValues((v) => ({ ...v, [field]: event.target.value })),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    // Before the store has read browser storage, a new session would be overwritten by it.
    if (!hydrated || creating) return;
    const parsed = parseNewSession(values);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    setCreating(true);
    const id = create(parsed.input);
    router.push(sessionHref({ id, isDemo: false }));
  }

  return (
    <form onSubmit={submit} noValidate className="on-cream space-y-4 rounded-card p-5 shadow-card sm:p-8">
      <h2 className="text-[1.6rem]">Set up the session</h2>
      <div>
        <Field label="Title">
          <input type="text" required maxLength={LIMITS.title} className={inputClass} {...bind("title")} />
        </Field>
        <FieldError id="title-error" message={errors.title} />
      </div>
      <div>
        <Field label="Problem statement" hint="What is the team trying to solve? Everyone sees this at the top of the session.">
          <textarea required rows={3} maxLength={LIMITS.problemStatement} className={inputClass} {...bind("problemStatement")} />
        </Field>
        <FieldError id="problemStatement-error" message={errors.problemStatement} />
      </div>
      <Field label="Objective (optional)" hint="What should the session produce?">
        <textarea rows={2} maxLength={LIMITS.objective} className={inputClass} {...bind("objective")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Field label="Team size" hint={`${LIMITS.teamMin} to ${LIMITS.teamMax}. Teammates are simulated in this prototype; you are the first.`}>
            <input type="number" inputMode="numeric" min={LIMITS.teamMin} max={LIMITS.teamMax} className={inputClass} {...bind("teamSize")} />
          </Field>
          <FieldError id="teamSize-error" message={errors.teamSize} />
        </div>
        <Field label="Duration (optional)" hint="For example, 45 minutes.">
          <input type="text" maxLength={LIMITS.duration} className={inputClass} {...bind("duration")} />
        </Field>
      </div>
      <Field label="Constraints (optional)" hint="One per line.">
        <textarea rows={3} className={inputClass} {...bind("constraints")} />
      </Field>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="primary" disabled={!hydrated || creating}>
          {creating ? "Creating…" : "Create session"}
        </Button>
        <Link href="/app/" className={buttonClass("quiet")}>Cancel</Link>
      </div>
      <p className="text-sm text-muted">Sessions are saved only in this browser. Nothing is sent anywhere.</p>
    </form>
  );
}
