"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Icon } from "@/components/ui";
import { PhotoImage } from "./PhotoImage";
import type { Coffee } from "./queries";
import { resizePhoto, type ResizedPhoto } from "./resize";

export type PhotoDraft = { picked: ResizedPhoto | null; removed: boolean };

export function PhotoField({
  coffee,
  draft,
  onChange,
  onBusy,
  error,
}: {
  coffee?: Coffee;
  draft: PhotoDraft;
  onChange: (draft: PhotoDraft) => void;
  onBusy: (busy: boolean) => void;
  error?: string;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [unreadable, setUnreadable] = useState(false);
  // Only the latest choice counts if another picture is picked while one is being prepared.
  const latest = useRef(0);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const toggleBusy = (value: boolean) => {
    setBusy(value);
    onBusy(value);
  };

  const pick = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    // Emptied so that choosing the same picture again still fires a change.
    input.value = "";
    if (!file) return;
    const turn = ++latest.current;
    setUnreadable(false);
    toggleBusy(true);
    try {
      const picked = await resizePhoto(file);
      if (turn !== latest.current) return;
      setPreview(URL.createObjectURL(picked.image));
      onChange({ picked, removed: false });
    } catch {
      if (turn === latest.current) setUnreadable(true);
    }
    if (turn === latest.current) toggleBusy(false);
  };

  const remove = () => {
    setPreview(null);
    setUnreadable(false);
    onChange({ picked: null, removed: Boolean(coffee?.photoVersion) });
  };

  const current = !draft.removed && coffee?.photoVersion ? { id: coffee.id, photoVersion: coffee.photoVersion } : null;
  const hasPhoto = Boolean(draft.picked || current);
  const message = unreadable ? "This picture could not be read." : error;

  return (
    <div className="field">
      <span>Photo of the bag (optional)</span>
      {draft.picked && preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Photo preview" className="coffee-photo" />
      ) : current ? (
        <PhotoImage coffee={current} alt="Photo preview" className="coffee-photo" />
      ) : null}
      <div className="photo-actions">
        {/* No `capture` attribute: iOS then offers both the camera and the library. */}
        <label className="button button--secondary">
          {hasPhoto ? "Replace photo" : "Add photo"}
          {/* No `name`: the original file is never submitted, only the resized copies. */}
          <input type="file" accept="image/*" className="sr-only" onChange={(event) => pick(event.target)} />
        </label>
        {hasPhoto ? (
          <Button variant="ghost" onClick={remove} disabled={busy}>
            <Icon name="trash" />
            Remove photo
          </Button>
        ) : null}
      </div>
      <p className="field-hint" role="status">
        {busy ? "Preparing photo…" : ""}
      </p>
      {message ? (
        <p className="field-error" role="alert">
          {message}
        </p>
      ) : null}
    </div>
  );
}
