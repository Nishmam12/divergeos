"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, inputClass } from "@/components/ui";
import { IDEA_LIMITS, parseIdea, type IdeaField, type IdeaFields, type RawIdea } from "./rules";

/** Rendered only while its modal is open, so each opening starts from `initial`. */
export function IdeaForm({ initial, submitLabel, serverError, onSubmit, onCancel }: {
  initial: RawIdea;
  submitLabel: string;
  /** A refusal from the session helpers, shown above the buttons. */
  serverError?: string;
  onSubmit: (fields: IdeaFields) => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<IdeaField, string>>>({});

  const bind = (field: IdeaField) => ({
    name: field,
    value: values[field],
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `idea-${field}-error` : undefined,
    onChange: (event: { target: { value: string } }) => setValues((v) => ({ ...v, [field]: event.target.value })),
  });
  const error = (field: IdeaField) =>
    errors[field] ? <p id={`idea-${field}-error`} role="alert" className="mt-1 text-sm text-coral">{errors[field]}</p> : null;

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = parseIdea(values);
    if (!parsed.ok) return setErrors(parsed.errors);
    setErrors({});
    onSubmit(parsed.fields);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div>
        <Field label="Title">
          <input type="text" maxLength={IDEA_LIMITS.title} className={inputClass} {...bind("title")} />
        </Field>
        {error("title")}
      </div>
      <div>
        <Field label="Description">
          <textarea rows={3} maxLength={IDEA_LIMITS.description} className={inputClass} {...bind("description")} />
        </Field>
        {error("description")}
      </div>
      <Field label="Intended user (optional)">
        <input type="text" maxLength={IDEA_LIMITS.short} className={inputClass} {...bind("intendedUser")} />
      </Field>
      <Field label="Problem it solves (optional)">
        <input type="text" maxLength={IDEA_LIMITS.short} className={inputClass} {...bind("problem")} />
      </Field>
      <Field label="How it works (optional)">
        <input type="text" maxLength={IDEA_LIMITS.short} className={inputClass} {...bind("mechanism")} />
      </Field>
      <Field label="Notes (optional)">
        <textarea rows={2} maxLength={IDEA_LIMITS.notes} className={inputClass} {...bind("notes")} />
      </Field>
      {serverError && <p role="alert" className="text-sm text-coral">{serverError}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="primary">{submitLabel}</Button>
        <Button variant="quiet" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
