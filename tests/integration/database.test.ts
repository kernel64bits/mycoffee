import { afterAll, beforeAll, expect, it } from "vitest";
import { Pool } from "pg";
import { migrate } from "../../scripts/migrate";
import { testDatabaseUrl } from "../../scripts/test-database";
import { listShots, setBest, writeShot } from "../../src/features/shots/queries";
import type { ShotData } from "../../src/features/shots/validation";

const url = testDatabaseUrl();
const pool = new Pool({ connectionString: url });

beforeAll(async () => {
  await pool.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public");
  await migrate(url);
  await migrate(url);
}, 30_000);
afterAll(async () => { await pool.end(); });

const names = async (sql: string) => (await pool.query(sql)).rows.map((r) => Object.values(r)[0]);

it("creates the tables and records each migration once", async () => {
  expect(await names("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY 1")).toEqual([
    "account", "coffee", "coffee_photo", "schema_migrations", "session", "shot", "user", "verification",
  ]);
  expect(await names("SELECT name FROM schema_migrations ORDER BY 1")).toEqual(["001_baseline.sql", "002_coffee.sql", "003_coffee_photo.sql", "004_shot.sql"]);
});

it("deletes the photo with its coffee", async () => {
  const { rows } = await pool.query("INSERT INTO coffee (brand, name) VALUES ('Brand', 'Name') RETURNING id");
  await pool.query("INSERT INTO coffee_photo (coffee_id, image, thumbnail) VALUES ($1, $2, $2)", [rows[0].id, Buffer.from([0xff, 0xd8, 0xff])]);
  await pool.query("DELETE FROM coffee WHERE id = $1", [rows[0].id]);
  expect(await names("SELECT count(*)::int FROM coffee_photo")).toEqual([0]);
});

const addCoffee = async (): Promise<string> =>
  (await pool.query("INSERT INTO coffee (brand, name) VALUES ('Brand', 'Name') RETURNING id")).rows[0].id;
const shot: ShotData = {
  basket: "double", clicks: 108, nextClicks: null, duration: 25, taste: null, inconclusive: false, comment: "", dose: 19, yield: null,
};
const addShot = async (coffeeId: string, change: Partial<ShotData> = {}) => {
  expect(await writeShot(pool, coffeeId, "", { ...shot, ...change })).toBe(true);
  return (await listShots(pool, coffeeId))[0].id;
};
const bests = async (coffeeId: string) =>
  (await listShots(pool, coffeeId)).filter((s) => s.isBest).map((s) => s.id).sort();

it("keeps one best shot per coffee and basket", async () => {
  const coffee = await addCoffee();
  const other = await addCoffee();
  const first = await addShot(coffee);
  const second = await addShot(coffee, { clicks: 106 });
  const single = await addShot(coffee, { basket: "single" });
  const elsewhere = await addShot(other);
  for (const id of [first, single, elsewhere]) await setBest(pool, id, true);
  await setBest(pool, second, true);
  expect(await bests(coffee)).toEqual([second, single].sort());
  expect(await bests(other)).toEqual([elsewhere]);
  // The database refuses a second mark on its own.
  await expect(pool.query("UPDATE shot SET is_best = true WHERE id = $1", [first])).rejects.toThrow("shot_one_best_idx");

  // Moving a best shot to the other basket, or making it inconclusive, clears its mark.
  await writeShot(pool, coffee, second, { ...shot, basket: "single" });
  expect(await bests(coffee)).toEqual([single]);
  await writeShot(pool, coffee, single, { ...shot, basket: "single", clicks: 101 });
  expect(await bests(coffee)).toEqual([single]);
  await writeShot(pool, coffee, single, { ...shot, basket: "single", inconclusive: true, duration: null });
  expect(await bests(coffee)).toEqual([]);
  await setBest(pool, single, true);
  expect(await bests(coffee)).toEqual([]);

  await setBest(pool, first, true);
  await setBest(pool, first, false);
  expect(await bests(coffee)).toEqual([]);
});

it("deletes the shots with their coffee", async () => {
  const coffee = await addCoffee();
  await addShot(coffee);
  await pool.query("DELETE FROM coffee WHERE id = $1", [coffee]);
  expect(await listShots(pool, coffee)).toEqual([]);
  expect(await writeShot(pool, coffee, "", shot)).toBe(false);
});
