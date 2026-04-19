import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("users", (t) => {
    t.uuid("id").primary().defaultTo(knex.fn.uuid());
    t.string("email").notNullable().unique();
    t.string("password_hash").notNullable();
    t.string("name").notNullable();
    t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("currencies", (t) => {
    t.string("code").primary();
    t.string("name").notNullable();
  });

  await knex.schema.createTable("rate_snapshots", (t) => {
    t.uuid("id").primary().defaultTo(knex.fn.uuid());
    t.string("base").notNullable();
    t.string("target").notNullable();
    t.decimal("rate", 18, 8).notNullable();
    t.timestamp("fetched_at").notNullable().defaultTo(knex.fn.now());
    t.index(["base", "target", "fetched_at"]);
  });

  await knex.schema.createTable("watchlist_items", (t) => {
    t.uuid("id").primary().defaultTo(knex.fn.uuid());
    t.uuid("user_id")
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    t.string("base").notNullable();
    t.string("target").notNullable();
    t.timestamp("added_at").notNullable().defaultTo(knex.fn.now());
    t.unique(["user_id", "base", "target"]);
  });

  await knex.schema.createTable("scheduler_jobs", (t) => {
    t.string("id").primary();
    t.string("schedule").notNullable();
    t.timestamp("last_run_at").nullable();
    t.boolean("enabled").notNullable().defaultTo(true);
  });

  await knex.schema.createTable("scheduler_job_instances", (t) => {
    t.uuid("id").primary().defaultTo(knex.fn.uuid());
    t.string("job_id")
      .notNullable()
      .references("id")
      .inTable("scheduler_jobs")
      .onDelete("CASCADE");
    t.timestamp("started_at").notNullable().defaultTo(knex.fn.now());
    t.timestamp("finished_at").nullable();
    t.string("status").notNullable().defaultTo("running");
    t.text("error").nullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("scheduler_job_instances");
  await knex.schema.dropTableIfExists("scheduler_jobs");
  await knex.schema.dropTableIfExists("watchlist_items");
  await knex.schema.dropTableIfExists("rate_snapshots");
  await knex.schema.dropTableIfExists("currencies");
  await knex.schema.dropTableIfExists("users");
}
