import type { Pool } from "pg";
import { isUuid } from "../../server/db/ids";
import type { ShotData } from "./validation";

export type Shot = ShotData & { id: string; coffeeId: string; isBest: boolean; createdAt: Date };

const SELECT = `SELECT id, coffee_id AS "coffeeId", basket, clicks, next_clicks AS "nextClicks",
    duration_s::float8 AS duration, taste, inconclusive, comment, dose_g::float8 AS dose, yield_g::float8 AS yield,
    is_best AS "isBest", created_at AS "createdAt"
  FROM shot`;

// Newest first.
export async function listShots(db: Pool, coffeeId: string) {
  if (!isUuid(coffeeId)) return [];
  const result = await db.query<Shot>(`${SELECT} WHERE coffee_id = $1 ORDER BY created_at DESC, id`, [coffeeId]);
  return result.rows;
}

export async function getShot(db: Pool, coffeeId: string, id: string) {
  if (!isUuid(coffeeId) || !isUuid(id)) return null;
  const result = await db.query<Shot>(`${SELECT} WHERE coffee_id = $1 AND id = $2`, [coffeeId, id]);
  return result.rows[0] ?? null;
}

const params = (shot: ShotData) => [
  shot.basket,
  shot.clicks,
  shot.nextClicks,
  shot.duration,
  shot.taste,
  shot.inconclusive,
  shot.comment,
  shot.dose,
  shot.yield,
];

// Adds a shot when `id` is empty, else updates it. False if the coffee or the shot does not exist.
export async function writeShot(db: Pool, coffeeId: string, id: string, shot: ShotData) {
  if (!isUuid(coffeeId) || (id && !isUuid(id))) return false;
  const result = id
    ? // The mark is lost when the shot becomes inconclusive, or moves to the other basket (which has its own).
      // In SET, `basket` and `is_best` are the values from before the update.
      await db.query(
        `UPDATE shot SET basket = $1, clicks = $2, next_clicks = $3, duration_s = $4, taste = $5, inconclusive = $6,
           comment = $7, dose_g = $8, yield_g = $9, is_best = is_best AND NOT $6 AND basket = $1
         WHERE coffee_id = $10 AND id = $11`,
        [...params(shot), coffeeId, id],
      )
    : await db.query(
        `INSERT INTO shot (basket, clicks, next_clicks, duration_s, taste, inconclusive, comment, dose_g, yield_g, coffee_id)
         SELECT $1, $2::integer, $3::integer, $4::numeric, $5, $6::boolean, $7, $8::numeric, $9::numeric, id
         FROM coffee WHERE id = $10`,
        [...params(shot), coffeeId],
      );
  return result.rowCount === 1;
}

// Marks or unmarks a shot as the best of its coffee and basket. An inconclusive shot is never marked.
export async function setBest(db: Pool, id: string, best: boolean) {
  if (!isUuid(id)) return;
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    // Lock the coffee so that two marks cannot cross each other.
    await client.query("SELECT 1 FROM coffee WHERE id = (SELECT coffee_id FROM shot WHERE id = $1) FOR UPDATE", [id]);
    const { rows } = await client.query<{ coffee_id: string; basket: string }>(
      "SELECT coffee_id, basket FROM shot WHERE id = $1 AND NOT inconclusive FOR UPDATE",
      [id],
    );
    if (rows[0]) {
      if (best) {
        await client.query("UPDATE shot SET is_best = false WHERE coffee_id = $1 AND basket = $2 AND is_best", [
          rows[0].coffee_id,
          rows[0].basket,
        ]);
      }
      await client.query("UPDATE shot SET is_best = $2 WHERE id = $1", [id, best]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

// Returns the id of the coffee the shot belonged to.
export async function removeShot(db: Pool, id: string) {
  if (!isUuid(id)) return null;
  const result = await db.query<{ coffee_id: string }>("DELETE FROM shot WHERE id = $1 RETURNING coffee_id", [id]);
  return result.rows[0]?.coffee_id ?? null;
}
