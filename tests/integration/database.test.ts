import { afterAll, beforeAll, expect, it } from "vitest";
import { Pool } from "pg";
import { migrate } from "../../scripts/migrate";
import { testDatabaseUrl } from "../../scripts/test-database";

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
    "account", "coffee", "schema_migrations", "session", "user", "verification",
  ]);
  expect(await names("SELECT name FROM schema_migrations ORDER BY 1")).toEqual(["001_baseline.sql", "002_coffee.sql"]);
});
