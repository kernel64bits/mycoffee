"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/server/auth/session";
import { getPool } from "@/server/db/client";
import { PHOTO_ERROR, parsePhoto } from "./photo";
import { isCoffeeId, writeCoffee } from "./queries";
import { parseCoffee, type CoffeeErrors, type CoffeeValues } from "./validation";

export type CoffeeFormState = { errors: CoffeeErrors & { photo?: string }; values: CoffeeValues } | null;

// Creates a coffee, or updates it when the form carries an id.
export async function saveCoffee(_prev: CoffeeFormState, form: FormData): Promise<CoffeeFormState> {
  await requireSession();
  const { values, errors } = parseCoffee(form);
  const photo = await parsePhoto(form);
  if (!photo || Object.keys(errors).length) {
    return { errors: photo ? errors : { ...errors, photo: PHOTO_ERROR }, values };
  }

  const id = await writeCoffee(String(form.get("id") ?? ""), values, photo);
  revalidatePath("/", "layout");
  redirect(`/coffees/${id}`);
}

export async function deleteCoffee(form: FormData) {
  await requireSession();
  const id = String(form.get("id"));
  if (isCoffeeId(id)) await getPool().query("DELETE FROM coffee WHERE id = $1", [id]);
  revalidatePath("/", "layout");
  redirect("/");
}
