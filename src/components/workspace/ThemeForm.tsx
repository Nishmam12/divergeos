"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, inputClass } from "@/components/ui";
import { THEME_LIMITS, parseTheme } from "./rules";

/** Rendered only while its modal is open, so each opening starts empty. */
export function ThemeForm({ onSubmit, onCancel, taken = [] }: {
  taken?: string[];
  onSubmit: (name: string, description: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string>();

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = parseTheme(name, description, taken);
    if (!parsed.ok) return setError(parsed.error);
    onSubmit(parsed.name, parsed.description);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <p className="text-sm text-muted">
        A theme is a group of ideas that point the same way. Grouping them is what lets the analysis show which directions
        are covered.
      </p>
      <div>
        <Field label="Theme name">
          <input
            type="text"
            value={name}
            maxLength={THEME_LIMITS.name}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "theme-error" : undefined}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
          />
        </Field>
        {error && <p id="theme-error" role="alert" className="mt-1 text-sm text-coral">{error}</p>}
      </div>
      <Field label="What it covers (optional)">
        <input type="text" value={description} maxLength={THEME_LIMITS.description} onChange={(event) => setDescription(event.target.value)} className={inputClass} />
      </Field>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="primary">Create theme</Button>
        <Button variant="quiet" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
