"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Button, Icon } from "@/components/ui";

// First tap shows the warning inline; only "Confirm delete" submits the surrounding form.
export function DeleteButton({ label, message }: { label: string; message: string }) {
  const [armed, setArmed] = useState(false);
  const { pending } = useFormStatus();
  if (!armed) {
    return (
      <Button variant="danger" className="button--large" onClick={() => setArmed(true)}>
        <Icon name="trash" />
        {label}
      </Button>
    );
  }
  return (
    <div className="delete-confirm" role="alert">
      <p>{message}</p>
      <div className="delete-confirm-actions">
        <Button variant="secondary" onClick={() => setArmed(false)} disabled={pending}>
          Cancel
        </Button>
        <Button type="submit" variant="danger" disabled={pending}>
          Confirm delete
        </Button>
      </div>
    </div>
  );
}
