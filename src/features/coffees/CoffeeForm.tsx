"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui";
import { saveCoffee } from "./actions";
import { PhotoField, type PhotoDraft } from "./PhotoField";
import type { Coffee } from "./queries";
import { MAX_NOTES, MAX_TEXT, type CoffeeValues } from "./validation";

export function CoffeeForm({ coffee }: { coffee?: Coffee }) {
  const [state, action, pending] = useActionState(saveCoffee, null);
  const [photo, setPhoto] = useState<PhotoDraft>({ picked: null, removed: false });
  const [resizing, setResizing] = useState(false);

  const submit = (form: FormData) => {
    if (photo.picked) {
      form.set("image", photo.picked.image, "image.jpg");
      form.set("thumbnail", photo.picked.thumbnail, "thumbnail.jpg");
    } else if (photo.removed) {
      form.set("removePhoto", "1");
    }
    action(form);
  };

  const field = (name: keyof CoffeeValues, label: string) => {
    const error = state?.errors[name];
    const props = {
      id: name,
      name,
      className: "field-control",
      // React resets the form after the action: after a failed submit, reset to what was typed.
      defaultValue: state?.values[name] ?? coffee?.[name] ?? "",
      autoComplete: "off",
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? `${name}-error` : undefined,
    };
    return (
      <div className="field">
        <label htmlFor={name}>{label}</label>
        {name === "notes" ? (
          <textarea {...props} rows={4} maxLength={MAX_NOTES} />
        ) : (
          <input {...props} maxLength={MAX_TEXT} autoCapitalize="words" />
        )}
        {error ? (
          <p id={`${name}-error`} className="field-error">
            {error}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <form action={submit} className="coffee-form" noValidate>
      {coffee ? <input type="hidden" name="id" value={coffee.id} /> : null}
      {field("brand", "Brand")}
      {field("name", "Name")}
      {field("country", "Country (optional)")}
      {field("notes", "Notes (optional)")}
      <PhotoField coffee={coffee} draft={photo} onChange={setPhoto} onBusy={setResizing} error={state?.errors.photo} />
      <Button type="submit" className="button--large" disabled={pending || resizing}>
        {pending ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}
