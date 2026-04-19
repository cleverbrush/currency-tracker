import { mapHandlers, type ServerBuilder } from "@cleverbrush/server";
import type { Knex } from "knex";
import { api } from "shared";
import type { Config } from "../config.js";
import type { AlertBroadcaster } from "../services/alertBroadcaster.js";
import type { FrankfurterClient } from "../services/frankfurter.js";
import type { RateCache } from "../services/rateCache.js";
import { createAlertHandlers } from "./handlers/alerts.js";
import { createAuthHandlers } from "./handlers/auth.js";
import { createRateHandlers } from "./handlers/rates.js";
import { createWatchlistHandlers } from "./handlers/watchlist.js";

export function registerEndpoints(
  server: ServerBuilder,
  db: Knex,
  config: Config,
  rateCache: RateCache,
  frankfurter: FrankfurterClient,
  alertBroadcaster: AlertBroadcaster,
) {
  const auth = createAuthHandlers(db, config.jwtSecret);
  const rates = createRateHandlers(db, rateCache, frankfurter);
  const watchlist = createWatchlistHandlers(db);
  const alerts = createAlertHandlers(db);

  const mapping = mapHandlers(api, {
    auth: {
      register: async (ctx) => auth.register(ctx.body),
      login: async (ctx) => auth.login(ctx.body),
      logout: async () => auth.logout(),
      me: async (ctx) => auth.me(ctx.principal),
    },
    currencies: {
      list: async () => rates.listCurrencies(),
    },
    rates: {
      latest: async (ctx) => rates.latest(ctx.query?.base),
      history: async (ctx) =>
        rates.history(
          ctx.query.base,
          ctx.query.target,
          ctx.query.from,
          ctx.query.to,
        ),
      convert: async (ctx) => rates.convert(ctx.body),
    },
    watchlist: {
      list: async (ctx) => watchlist.list(ctx.principal.sub),
      add: async (ctx) => watchlist.add(ctx.principal.sub, ctx.body),
      remove: async (ctx) => watchlist.remove(ctx.principal.sub, ctx.params.id),
    },
    alerts: {
      list: async (ctx) => alerts.list(ctx.principal.sub),
      create: async (ctx) => alerts.create(ctx.principal.sub, ctx.body),
      remove: async (ctx) => alerts.remove(ctx.principal.sub, ctx.params.id),
    },
    ws: {
      liveRates: async function* (ctx) {
        let pairs: Set<string> | undefined;

        for await (const msg of ctx.incoming) {
          pairs = new Set(msg.pairs);
          break;
        }

        if (!pairs) return;

        const onUpdate = (
          entries: Array<{
            base: string;
            target: string;
            rate: number;
            timestamp: string;
          }>,
        ) => {
          for (const entry of entries) {
            const pairKey = `${entry.base}/${entry.target}`;
            if (pairs.has(pairKey)) {
              rateCache.emit("_yield", entry);
            }
          }
        };

        rateCache.on("update", onUpdate);

        try {
          while (true) {
            const entry = await new Promise<{
              base: string;
              target: string;
              rate: number;
              timestamp: string;
            }>((resolve) => {
              rateCache.once("_yield", resolve);
            });
            yield {
              base: entry.base,
              target: entry.target,
              rate: entry.rate,
              timestamp: entry.timestamp,
            };
          }
        } finally {
          rateCache.off("update", onUpdate);
        }
      },
      liveAlerts: async function* (ctx) {
        const userId = ctx.principal.sub;

        const emitter = alertBroadcaster.register(userId);

        try {
          while (true) {
            const message = await new Promise<{
              alertId: string;
              base: string;
              target: string;
              rate: number;
              threshold: number;
              direction: string;
              timestamp: string;
            }>((resolve) => {
              emitter.once("alert", resolve);
            });
            yield message;
          }
        } finally {
          alertBroadcaster.unregister(userId);
        }
      },
    },
  });

  server.handleAll(mapping);
}
