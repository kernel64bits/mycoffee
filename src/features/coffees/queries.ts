import { getPool } from "@/server/db/client";
import { isUuid } from "@/server/db/ids";
import type { PhotoChange } from "./photo";
import type { CoffeeValues } from "./validation";

// `photoVersion` changes with the photo, and is null without one.
export type Coffee = CoffeeValues & { id: string; photoVersion: string | null };

// Never selects the picture bytes: only the date of the photo.
const COLUMNS = `c.id, c.brand, c.name, c.country, c.notes,
    floor(extract(epoch FROM p.updated_at) * 1000)::text AS "photoVersion"`;
const FROM = "FROM coffee c LEFT JOIN coffee_photo p ON p.coffee_id = c.id";
const SELECT = `SELECT ${COLUMNS} ${FROM}`;

export const isCoffeeId = isUuid;

// The clicks of the best shot of each basket, or null.
export type CoffeeListItem = Coffee & { bestDouble: number | null; bestSingle: number | null };

// Most recently used first: by latest shot, or by creation for a coffee without shots.
export async function listCoffees() {
  const result = await getPool().query<CoffeeListItem>(
    `SELECT ${COLUMNS}, d.clicks AS "bestDouble", s.clicks AS "bestSingle"
     ${FROM}
     LEFT JOIN shot d ON d.coffee_id = c.id AND d.basket = 'double' AND d.is_best
     LEFT JOIN shot s ON s.coffee_id = c.id AND s.basket = 'single' AND s.is_best
     ORDER BY coalesce((SELECT max(created_at) FROM shot WHERE coffee_id = c.id), c.created_at) DESC, c.id`,
  );
  return result.rows;
}

export async function getCoffee(id: string) {
  if (!isCoffeeId(id)) return null;
  const result = await getPool().query<Coffee>(`${SELECT} WHERE c.id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function getPhoto(id: string, size: "full" | "thumb") {
  if (!isCoffeeId(id)) return null;
  const column = size === "thumb" ? "thumbnail" : "image";
  const result = await getPool().query<{ bytes: Buffer<ArrayBuffer>; version: string }>(
    `SELECT ${column} AS bytes, floor(extract(epoch FROM updated_at) * 1000)::text AS version
     FROM coffee_photo WHERE coffee_id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}

// Creates the coffee when `id` is empty, else updates it, together with its photo. Returns the id.
export async function writeCoffee(id: string, values: CoffeeValues, photo: PhotoChange) {
  const params = [values.brand, values.name, values.country, values.notes];
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    let exists = false;
    if (!id) {
      const result = await client.query<{ id: string }>(
        "INSERT INTO coffee (brand, name, country, notes) VALUES ($1, $2, $3, $4) RETURNING id",
        params,
      );
      id = result.rows[0].id;
      exists = true;
    } else if (isCoffeeId(id)) {
      const result = await client.query("UPDATE coffee SET brand = $1, name = $2, country = $3, notes = $4 WHERE id = $5", [
        ...params,
        id,
      ]);
      exists = result.rowCount === 1;
    }
    if (exists && photo.kind === "replace") {
      await client.query(
        `INSERT INTO coffee_photo (coffee_id, image, thumbnail) VALUES ($1, $2, $3)
         ON CONFLICT (coffee_id) DO UPDATE SET image = $2, thumbnail = $3, updated_at = now()`,
        [id, Buffer.from(photo.image), Buffer.from(photo.thumbnail)],
      );
    } else if (exists && photo.kind === "remove") {
      await client.query("DELETE FROM coffee_photo WHERE coffee_id = $1", [id]);
    }
    await client.query("COMMIT");
    return id;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
