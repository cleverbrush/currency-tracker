import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("user_alerts", (t) => {
    t.uuid("id").primary().defaultTo(knex.fn.uuid());
    t.uuid("user_id")
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    t.string("base").notNullable();
    t.string("target").notNullable();
    t.decimal("threshold", 18, 8).notNullable();
    t.string("direction").notNullable().checkIn(["above", "below"]);
    t.timestamp("triggered_at").nullable();
    t.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    t.index(["user_id", "triggered_at"]);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("user_alerts");
}
