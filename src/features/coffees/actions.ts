"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/server/auth/session";
import { getPool } from "@/server/db/client";
import { isCoffeeId } from "./queries";
import { parseCoffee, type CoffeeErrors, type CoffeeValues } from "./validation";

export type CoffeeFormState = { errors: CoffeeErrors; values: CoffeeValues } | null;

// Creates a coffee, or updates it when the form carries an id.
export async function saveCoffee(_prev: CoffeeFormState, form: FormData): Promise<CoffeeFormState> {
  await requireSession();
  const { values, errors } = parseCoffee(form);
  if (Object.keys(errors).length) return { errors, values };

  const params = [values.brand, values.name, values.country, values.notes];
  let id = String(form.get("id") ?? "");
  if (!id) {
    const result = await getPool().query<{ id: string }>(
      "INSERT INTO coffee (brand, name, country, notes) VALUES ($1, $2, $3, $4) RETURNING id",
      params,
    );
    id = result.rows[0].id;
  } else if (isCoffeeId(id)) {
    await getPool().query("UPDATE coffee SET brand = $1, name = $2, country = $3, notes = $4 WHERE id = $5", [...params, id]);
  }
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
