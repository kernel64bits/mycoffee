import { z } from "zod";
import { getPool } from "@/server/db/client";
import type { CoffeeValues } from "./validation";

export type Coffee = CoffeeValues & { id: string };

const COLUMNS = "id, brand, name, country, notes";

// Ids come from the URL: anything that is not a uuid would make Postgres throw.
export const isCoffeeId = (id: string) => z.guid().safeParse(id).success;

// Newest first. "Most recently used" (SPEC.md section 2) needs shots.
export async function listCoffees() {
  const result = await getPool().query<Coffee>(`SELECT ${COLUMNS} FROM coffee ORDER BY created_at DESC, id`);
  return result.rows;
}

export async function getCoffee(id: string) {
  if (!isCoffeeId(id)) return null;
  const result = await getPool().query<Coffee>(`SELECT ${COLUMNS} FROM coffee WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}
