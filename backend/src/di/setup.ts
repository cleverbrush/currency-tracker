import { ServiceCollection } from "@cleverbrush/di";
import type { Config } from "../config.js";
import { createKnex } from "../db/migrate.js";
import { AlertBroadcaster } from "../services/alertBroadcaster.js";
import { FrankfurterClient } from "../services/frankfurter.js";
import { RateCache } from "../services/rateCache.js";
import {
  AlertBroadcasterToken,
  ConfigToken,
  FrankfurterClientToken,
  KnexToken,
  RateCacheToken,
} from "./tokens.js";

export function createContainer(config: Config) {
  const sc = new ServiceCollection();

  sc.addSingleton(ConfigToken, () => config);

  sc.addSingleton(KnexToken, () => createKnex(config.databaseUrl));

  sc.addSingleton(
    FrankfurterClientToken,
    () => new FrankfurterClient(config.frankfurterBaseUrl),
  );

  sc.addSingleton(RateCacheToken, () => new RateCache());

  sc.addSingleton(AlertBroadcasterToken, () => new AlertBroadcaster());

  return sc.buildServiceProvider();
}
