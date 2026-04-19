import { query } from "@cleverbrush/knex-schema";
import { ActionResult } from "@cleverbrush/server";
import type { Knex } from "knex";
import type {
  ConvertBody,
  ConvertResponse,
  HistoryResponse,
  LatestRatesResponse,
} from "shared";
import { CurrencyDbSchema, RateSnapshotDbSchema } from "../../db/schemas.js";
import type { FrankfurterClient } from "../../services/frankfurter.js";
import type { RateCache } from "../../services/rateCache.js";

export function createRateHandlers(
  db: Knex,
  rateCache: RateCache,
  frankfurter: FrankfurterClient,
) {
  return {
    async latest(base?: string) {
      const effectiveBase = base ?? "USD";
      const cached = rateCache.getLatest(effectiveBase);

      if (cached.length > 0) {
        const rates: Record<string, number> = {};
        for (const entry of cached) {
          rates[entry.target] = entry.rate;
        }
        const response: LatestRatesResponse = {
          base: effectiveBase,
          date: cached[0]!.timestamp,
          rates,
        };
        return ActionResult.ok(response);
      }

      const frankfurterData = await frankfurter.getLatestRates(effectiveBase);
      const response: LatestRatesResponse = {
        base: frankfurterData.base,
        date: frankfurterData.date,
        rates: frankfurterData.rates,
      };
      return ActionResult.ok(response);
    },

    async history(base: string, target: string, from: string, to: string) {
      const snapshots = await query(db, RateSnapshotDbSchema)
        .where((t) => t.base, "=", base)
        .where((t) => t.target, "=", target)
        .where((t) => t.fetchedAt, ">=", new Date(from))
        .where((t) => t.fetchedAt, "<=", new Date(to))
        .execute();

      let points: Array<{ date: string; rate: number }>;

      if (snapshots.length > 0) {
        points = snapshots.map((s) => ({
          date:
            s.fetchedAt instanceof Date
              ? s.fetchedAt.toISOString().split("T")[0]!
              : String(s.fetchedAt),
          rate: Number(s.rate),
        }));
      } else {
        points = await frankfurter.getHistoricalRates(base, target, from, to);
      }

      const response: HistoryResponse = {
        base,
        target,
        points,
      };
      return ActionResult.ok(response);
    },

    async convert(body: ConvertBody) {
      const cached = rateCache.getRate(body.from, body.to);
      let rate: number;

      if (cached) {
        rate = cached.rate;
      } else {
        const data = await frankfurter.getLatestRates(body.from);
        rate = data.rates[body.to]!;
      }

      const response: ConvertResponse = {
        from: body.from,
        to: body.to,
        amount: body.amount,
        result: body.amount * rate,
        rate,
      };
      return ActionResult.ok(response);
    },

    async listCurrencies() {
      const currencies = await query(db, CurrencyDbSchema).execute();
      return ActionResult.ok(currencies);
    },
  };
}
