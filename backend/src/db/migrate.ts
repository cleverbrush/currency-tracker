import type { Knex } from "knex";
import knexLib from "knex";
import * as m001 from "./migrations/001_initial.js";
import * as m002 from "./migrations/002_alerts.js";

const migrations: Array<{
  name: string;
  up: (knex: Knex) => Promise<void>;
  down: (knex: Knex) => Promise<void>;
}> = [
  { name: "001_initial", ...m001 },
  { name: "002_alerts", ...m002 },
];

export async function runMigrations(db: Knex): Promise<void> {
  const exists = await db.schema.hasTable("knex_migrations");
  if (!exists) {
    await db.schema.createTable("knex_migrations", (t) => {
      t.increments("id");
      t.string("name").notNullable().unique();
      t.timestamp("migration_time").notNullable().defaultTo(db.fn.now());
    });
  }

  const applied = await db("knex_migrations").select("name");
  const appliedNames = new Set(applied.map((r: { name: string }) => r.name));

  for (const migration of migrations) {
    if (!appliedNames.has(migration.name)) {
      console.log(`Running migration: ${migration.name}`);
      await migration.up(db);
      await db("knex_migrations").insert({
        name: migration.name,
      });
    }
  }

  console.log("All migrations applied.");
}

export function createKnex(connectionString: string): Knex {
  return knexLib({
    client: "pg",
    connection: connectionString,
    pool: { min: 2, max: 10 },
  });
}
