"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/server/auth/session";
import { getPool } from "@/server/db/client";
import { removeShot, setBest, writeShot } from "./queries";
import { parseShot, type ShotErrors, type ShotValues } from "./validation";

export type ShotFormState = { errors: ShotErrors; values: ShotValues } | null;

// Adds a shot, or updates it when the form carries an id.
export async function saveShot(_prev: ShotFormState, form: FormData): Promise<ShotFormState> {
  await requireSession();
  const { values, errors, data } = parseShot(form);
  if (!data) return { errors, values };

  const coffeeId = String(form.get("coffeeId"));
  const saved = await writeShot(getPool(), coffeeId, String(form.get("id") ?? ""), data);
  revalidatePath("/", "layout");
  redirect(saved ? `/coffees/${coffeeId}` : "/");
}

export async function markBest(form: FormData) {
  await requireSession();
  await setBest(getPool(), String(form.get("id")), form.get("best") === "1");
  revalidatePath("/", "layout");
}

// From the history the page stays; from the shot page (`leave`) it goes back to the coffee.
export async function deleteShot(form: FormData) {
  await requireSession();
  const coffeeId = await removeShot(getPool(), String(form.get("id")));
  revalidatePath("/", "layout");
  if (form.has("leave")) redirect(coffeeId ? `/coffees/${coffeeId}` : "/");
}
