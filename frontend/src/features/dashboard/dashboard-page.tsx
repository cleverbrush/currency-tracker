import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { HistoryResponse, LatestRatesResponse } from "shared";
import { client } from "../../api/client.js";
import { Sparkline } from "../../components/charts.js";

interface PairCard {
  base: string;
  target: string;
  rate: number;
  prevRate: number | null;
  history: number[];
}

const MAJOR_PAIRS = [
  ["EUR", "USD"],
  ["GBP", "USD"],
  ["USD", "JPY"],
  ["USD", "CHF"],
  ["AUD", "USD"],
  ["USD", "CAD"],
  ["EUR", "GBP"],
  ["EUR", "JPY"],
];

export function DashboardPage() {
  const [pairs, setPairs] = useState<PairCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRates() {
      try {
        const data = (await client.rates.latest({
          query: {},
        })) as LatestRatesResponse;
        const cards: PairCard[] = MAJOR_PAIRS.map(([base, target]) => {
          let rate = 0;
          if (base === data.base) {
            rate = data.rates[target!] ?? 0;
          } else if (target === data.base) {
            const inverse = data.rates[base!];
            rate = inverse ? 1 / inverse : 0;
          } else {
            const baseRate = data.rates[base!];
            const targetRate = data.rates[target!];
            if (baseRate && targetRate) {
              rate = targetRate / baseRate;
            }
          }
          return {
            base: base!,
            target: target!,
            rate,
            prevRate: null,
            history: [rate],
          };
        });
        setPairs(cards);

        const to = new Date().toISOString().split("T")[0]!;
        const from = new Date(Date.now() - 7 * 86400000)
          .toISOString()
          .split("T")[0]!;

        const historyResults = await Promise.allSettled(
          MAJOR_PAIRS.map(
            ([b, t]) =>
              client.rates.history({
                query: { base: b!, target: t!, from, to },
              }) as Promise<HistoryResponse>,
          ),
        );

        setPairs((prev) =>
          prev.map((card, i) => {
            const result = historyResults[i];
            if (
              result?.status === "fulfilled" &&
              result.value.points.length > 1
            ) {
              return {
                ...card,
                history: result.value.points.map((p) => p.rate),
              };
            }
            return card;
          }),
        );
      } catch (err) {
        console.error("Failed to fetch rates:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchRates();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-zinc-400">Loading rates...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Dashboard</h1>
        <p className="text-sm text-zinc-400">Live currency exchange rates</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AnimatePresence>
          {pairs.map((pair) => (
            <motion.div
              key={`${pair.base}/${pair.target}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 backdrop-blur-sm"
            >
              <Link to={`/pair/${pair.base}/${pair.target}`} className="block">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-zinc-400">
                    {pair.base}/{pair.target}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-xs font-medium ${
                      pair.prevRate !== null && pair.rate > pair.prevRate
                        ? "bg-emerald-900/50 text-emerald-400"
                        : pair.prevRate !== null && pair.rate < pair.prevRate
                          ? "bg-rose-900/50 text-rose-400"
                          : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {pair.prevRate !== null
                      ? `${(((pair.rate - pair.prevRate) / pair.prevRate) * 100).toFixed(2)}%`
                      : "—"}
                  </span>
                </div>
                <div className="mt-2 text-2xl font-bold tabular-nums text-zinc-100">
                  <motion.span
                    key={pair.rate}
                    initial={{
                      color: "#22d3ee",
                    }}
                    animate={{
                      color: "#f4f4f5",
                    }}
                    transition={{
                      duration: 0.8,
                    }}
                  >
                    {pair.rate.toFixed(4)}
                  </motion.span>
                </div>
                <div className="mt-2 text-cyan-400">
                  <Sparkline values={pair.history} />
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
