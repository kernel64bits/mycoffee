"use client";

import { Icon } from "@/components/ui";

// A number with large - and + buttons; it can also be typed. From an empty field the buttons start at `from`.
export function Stepper({
  id,
  label,
  value,
  from,
  onChange,
  error,
}: {
  id: string;
  label: string;
  value: string;
  from?: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const step = (by: number) => {
    const current = Number(value || from);
    if (Number.isInteger(current)) onChange(String(Math.max(0, current + by)));
  };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="stepper">
        <button type="button" className="stepper-button" onClick={() => step(-1)} aria-label={`${label}: one less`}>
          <Icon name="minus" width="26" height="26" />
        </button>
        <input
          id={id}
          name={id}
          className="field-control stepper-input"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          placeholder="–"
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <button type="button" className="stepper-button" onClick={() => step(1)} aria-label={`${label}: one more`}>
          <Icon name="plus" width="26" height="26" />
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
