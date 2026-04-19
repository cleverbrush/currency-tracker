import { query } from "@cleverbrush/knex-schema";
import type { Knex } from "knex";
import { registerEndpoints } from "./api/endpoints.js";
import { loadConfig } from "./config.js";
import { runMigrations } from "./db/migrate.js";
import { CurrencyDbSchema } from "./db/schemas.js";
import { createContainer } from "./di/setup.js";
import {
  AlertBroadcasterToken,
  FrankfurterClientToken,
  KnexToken,
  RateCacheToken,
} from "./di/tokens.js";
import { createServer } from "./server.js";
import type { AlertBroadcaster } from "./services/alertBroadcaster.js";
import type { FrankfurterClient } from "./services/frankfurter.js";
import type { RateCache } from "./services/rateCache.js";

async function seedCurrencies(
  db: Knex,
  frankfurter: FrankfurterClient,
): Promise<void> {
  const existing = await query(db, CurrencyDbSchema).execute();
  if (existing.length > 0) return;

  console.log("Seeding currencies from Frankfurter API...");
  const currencies = await frankfurter.getCurrencies();
  await query(db, CurrencyDbSchema).insertMany(currencies);
  console.log(`Seeded ${currencies.length} currencies.`);
}

async function pollRates(
  frankfurter: FrankfurterClient,
  rateCache: RateCache,
): Promise<void> {
  try {
    const data = await frankfurter.getLatestRates("USD");
    const timestamp = new Date().toISOString();
    const entries = Object.entries(data.rates).map(([target, rate]) => ({
      base: data.base,
      target,
      rate,
      timestamp,
    }));
    rateCache.update(entries);
  } catch (err) {
    console.error("Rate poll failed:", err);
  }
}

async function main(): Promise<void> {
  const config = loadConfig();
  const container = createContainer(config);

  const db = container.get(KnexToken) as Knex;
  const frankfurter = container.get(
    FrankfurterClientToken,
  ) as FrankfurterClient;
  const rateCache = container.get(RateCacheToken) as RateCache;
  const alertBroadcaster = container.get(
    AlertBroadcasterToken,
  ) as AlertBroadcaster;

  // Run migrations
  await runMigrations(db);

  // Seed currencies
  await seedCurrencies(db, frankfurter);

  // Create server
  const server = createServer(config);

  // Register all endpoints
  registerEndpoints(
    server,
    db,
    config,
    rateCache,
    frankfurter,
    alertBroadcaster,
  );

  // Initial rate poll
  await pollRates(frankfurter, rateCache);

  // Schedule rate polling
  const intervalMs = config.pollIntervalMinutes * 60 * 1000;
  setInterval(() => {
    pollRates(frankfurter, rateCache);
  }, intervalMs);

  // Start server
  const httpServer = await server.listen(config.port);
  console.log(`Currency Exchange API running on port ${config.port}`);

  // Graceful shutdown
  const shutdown = async () => {
    console.log("Shutting down...");
    httpServer.close();
    await db.destroy();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
