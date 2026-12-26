"use client";

import { startTransition, useActionState, useState } from "react";
import { Button } from "@/components/ui";
import { saveShot } from "./actions";
import { BASKET_LABEL, TASTE_LABEL } from "./format";
import type { Prefill } from "./prefill";
import type { Shot } from "./queries";
import { Stepper } from "./Stepper";
import { useTimer } from "./timer";
import { BASKETS, MAX_COMMENT, TASTES, type ShotValues } from "./validation";
import "./shots.css";

const text = (value: number | null) => (value === null ? "" : String(value));

// New shot (with `defaults` per basket) or edit of `shot`.
export function ShotForm({ coffeeId, shot, defaults }: { coffeeId: string; shot?: Shot; defaults?: Prefill }) {
  const [state, action, pending] = useActionState(saveShot, null);
  // Null clicks and dose mean "not touched": they follow the prefill of the chosen basket.
  const [values, setValues] = useState<Omit<ShotValues, "clicks" | "dose"> & { clicks: string | null; dose: string | null }>({
    basket: shot?.basket ?? "double",
    clicks: shot ? String(shot.clicks) : null,
    nextClicks: text(shot?.nextClicks ?? null),
    duration: text(shot?.duration ?? null),
    taste: shot?.taste ?? "",
    inconclusive: shot?.inconclusive ?? false,
    comment: shot?.comment ?? "",
    dose: shot ? text(shot.dose) : null,
    yield: text(shot?.yield ?? null),
  });
  const set = (change: Partial<typeof values>) => setValues((old) => ({ ...old, ...change }));
  const clicks = values.clicks ?? defaults?.[values.basket].clicks ?? "";
  const dose = values.dose ?? defaults?.[values.basket].dose ?? "";
  const errors = state?.errors ?? {};
  const timer = useTimer((duration) => set({ duration }));
  const running = timer.elapsed !== null;
  // The optional fields are folded away on a new shot, so that Save fits on a phone screen.
  const [moreOpen, setMoreOpen] = useState(Boolean(shot));
  const moreError = Boolean(errors.dose || errors.yield || errors.nextClicks || errors.comment);

  const error = (name: keyof ShotValues) =>
    errors[name] ? (
      <p id={`${name}-error`} className="field-error">
        {errors[name]}
      </p>
    ) : null;

  const decimal = (name: "duration" | "dose" | "yield", label: string, value: string, className = "") => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        className={`field-control ${className}`}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(event) => set({ [name]: event.target.value })}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
      />
      {error(name)}
    </div>
  );

  return (
    <form
      action={action}
      // Submitting by hand keeps React from resetting the fields after the action.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => action(form));
      }}
      className="shot-form"
      noValidate
    >
      <input type="hidden" name="coffeeId" value={coffeeId} />
      {shot ? <input type="hidden" name="id" value={shot.id} /> : null}

      <fieldset className="segmented">
        <legend className="sr-only">Basket</legend>
        {BASKETS.map((basket) => (
          <label key={basket}>
            <input type="radio" name="basket" value={basket} checked={values.basket === basket} onChange={() => set({ basket })} />
            {BASKET_LABEL[basket]}
          </label>
        ))}
      </fieldset>

      <Stepper id="clicks" label="Grinder clicks" value={clicks} onChange={(value) => set({ clicks: value })} error={errors.clicks} />

      {shot ? (
        decimal("duration", "Time (s)", values.duration, "shot-time")
      ) : (
        <div className="field">
          <label htmlFor="duration">Time (s)</label>
          <div className="timer">
            <input
              id="duration"
              name="duration"
              className="field-control shot-time"
              inputMode="decimal"
              autoComplete="off"
              value={timer.elapsed ?? values.duration}
              readOnly={running}
              onChange={(event) => set({ duration: event.target.value })}
              aria-invalid={Boolean(errors.duration)}
              aria-describedby={errors.duration ? "duration-error" : undefined}
            />
            <button type="button" className={`timer-button${running ? " timer-button--running" : ""}`} onClick={timer.toggle}>
              {running ? "Stop" : "Start"}
            </button>
          </div>
          {error("duration")}
        </div>
      )}

      <fieldset className="segmented">
        <legend className="sr-only">Taste</legend>
        {(["", ...TASTES] as const).map((taste) => (
          <label key={taste}>
            <input type="radio" name="taste" value={taste} checked={values.taste === taste} onChange={() => set({ taste })} />
            {taste ? TASTE_LABEL[taste] : "–"}
            {taste ? null : <span className="sr-only">No taste</span>}
          </label>
        ))}
      </fieldset>

      <label className="shot-toggle">
        <input
          type="checkbox"
          name="inconclusive"
          checked={values.inconclusive}
          onChange={(event) => set({ inconclusive: event.target.checked })}
        />
        Inconclusive (channeling…)
      </label>

      <details className="shot-more" open={moreOpen || moreError} onToggle={(event) => setMoreOpen(event.currentTarget.open)}>
        <summary>{dose ? `Dose ${dose} g` : "Dose"}, yield, try next, comment</summary>
        <div className="shot-more-fields">
          <div className="shot-weights">
            {decimal("dose", "Dose in (g)", dose)}
            {decimal("yield", "Yield out (g)", values.yield)}
          </div>

          <Stepper
            id="nextClicks"
            label="Try next (clicks)"
            value={values.nextClicks}
            from={clicks}
            onChange={(nextClicks) => set({ nextClicks })}
            error={errors.nextClicks}
          />

          <div className="field">
            <label htmlFor="comment">Comment</label>
            <textarea
              id="comment"
              name="comment"
              className="field-control"
              rows={2}
              maxLength={MAX_COMMENT}
              value={values.comment}
              onChange={(event) => set({ comment: event.target.value })}
            />
            {error("comment")}
          </div>
        </div>
      </details>

      <div className="shot-submit">
        {state ? (
          <p className="field-error" role="alert">
            Not saved: check the fields above.
          </p>
        ) : null}
        <Button type="submit" className="button--large" disabled={pending || running}>
          {pending ? "Saving…" : "Save shot"}
        </Button>
      </div>
    </form>
  );
}
