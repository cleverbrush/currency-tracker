import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import type { HistoryResponse } from "shared";
import { client } from "../../api/client.js";

type TimeRange = "1D" | "1W" | "1M" | "3M";

function getDateRange(range: TimeRange): {
  from: string;
  to: string;
} {
  const to = new Date();
  const from = new Date();

  switch (range) {
    case "1D":
      from.setDate(from.getDate() - 1);
      break;
    case "1W":
      from.setDate(from.getDate() - 7);
      break;
    case "1M":
      from.setMonth(from.getMonth() - 1);
      break;
    case "3M":
      from.setMonth(from.getMonth() - 3);
      break;
  }

  return {
    from: from.toISOString().split("T")[0]!,
    to: to.toISOString().split("T")[0]!,
  };
}

export function PairDetailPage() {
  const { base, target } = useParams<{
    base: string;
    target: string;
  }>();
  const [range, setRange] = useState<TimeRange>("1M");
  const [history, setHistory] = useState<HistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!base || !target) return;

    async function fetchHistory() {
      setLoading(true);
      try {
        const { from, to } = getDateRange(range);
        const data = (await client.rates.history({
          query: { base: base!, target: target!, from, to },
        })) as HistoryResponse;
        setHistory(data);
      } catch (err) {
        console.error("Failed to fetch history:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, [base, target, range]);

  useEffect(() => {
    if (!history || !chartRef.current || history.points.length === 0) return;

    let chart: ReturnType<
      typeof import("lightweight-charts").createChart
    > | null = null;

    import("lightweight-charts").then(({ createChart }) => {
      if (!chartRef.current) return;

      chart = createChart(chartRef.current, {
        width: chartRef.current.clientWidth,
        height: 400,
        layout: {
          background: { color: "#18181b" },
          textColor: "#a1a1aa",
        },
        grid: {
          vertLines: { color: "#27272a" },
          horzLines: { color: "#27272a" },
        },
      });

      const areaSeries = chart.addAreaSeries({
        lineColor: "#22d3ee",
        topColor: "rgba(34, 211, 238, 0.3)",
        bottomColor: "rgba(34, 211, 238, 0.01)",
        lineWidth: 2,
      });

      const seriesData = history.points.map((p) => ({
        time: p.date as string,
        value: p.rate,
      }));

      areaSeries.setData(seriesData);
      chart.timeScale().fitContent();
    });

    return () => {
      if (chart) {
        chart.remove();
      }
    };
  }, [history]);

  const ranges: TimeRange[] = ["1D", "1W", "1M", "3M"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">
          {base}/{target}
        </h1>
        {history && history.points.length > 0 && (
          <div className="mt-2">
            <span className="text-4xl font-bold tabular-nums text-zinc-100">
              {history.points[history.points.length - 1]!.rate.toFixed(4)}
            </span>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        {ranges.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRange(r)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              range === r
                ? "bg-cyan-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex h-96 items-center justify-center">
          <div className="text-zinc-400">Loading chart...</div>
        </div>
      ) : (
        <div
          ref={chartRef}
          className="rounded-xl border border-zinc-800 bg-zinc-900/50"
        />
      )}
    </div>
  );
}
