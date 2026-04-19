import { useCallback, useEffect, useState } from "react";
import type { Alert } from "shared";
import { client } from "../../api/client.js";
import { MiniPie } from "../../components/charts.js";

export function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newBase, setNewBase] = useState("");
  const [newTarget, setNewTarget] = useState("");
  const [newThreshold, setNewThreshold] = useState("");
  const [newDirection, setNewDirection] = useState<"above" | "below">("above");

  const fetchAlerts = useCallback(async () => {
    try {
      const data = (await client.alerts.list({})) as Alert[];
      setAlerts(data);
    } catch (err) {
      console.error("Failed to fetch alerts:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleCreate = async () => {
    if (!newBase || !newTarget || !newThreshold) return;
    try {
      await client.alerts.create({
        body: {
          base: newBase,
          target: newTarget,
          threshold: Number(newThreshold),
          direction: newDirection,
        },
      });
      setNewBase("");
      setNewTarget("");
      setNewThreshold("");
      setShowCreate(false);
      fetchAlerts();
    } catch (err) {
      console.error("Failed to create alert:", err);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await client.alerts.remove({ params: { id } });
      fetchAlerts();
    } catch (err) {
      console.error("Failed to remove alert:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-zinc-400">Loading alerts...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Price Alerts</h1>
          <p className="text-sm text-zinc-400">
            Get notified when rates hit your targets
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(!showCreate)}
          className="rounded-md bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500"
        >
          Create Alert
        </button>
      </div>

      {showCreate && (
        <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Base (e.g. EUR)"
              value={newBase}
              onChange={(e) => setNewBase(e.target.value.toUpperCase())}
              className="flex-1 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-cyan-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Target (e.g. USD)"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value.toUpperCase())}
              className="flex-1 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <div className="flex gap-3">
            <input
              type="number"
              placeholder="Threshold"
              value={newThreshold}
              onChange={(e) => setNewThreshold(e.target.value)}
              className="flex-1 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-cyan-500 focus:outline-none"
            />
            <select
              value={newDirection}
              onChange={(e) =>
                setNewDirection(e.target.value as "above" | "below")
              }
              className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-cyan-500 focus:outline-none"
            >
              <option value="above">Above</option>
              <option value="below">Below</option>
            </select>
            <button
              type="button"
              onClick={handleCreate}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
            >
              Create
            </button>
          </div>
        </div>
      )}

      {alerts.length === 0 ? (
        <div className="text-center text-zinc-400">
          No alerts configured. Create one to get started.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-zinc-800">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/50">
                <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">
                  Pair
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">
                  Direction
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">
                  Threshold
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-sm font-medium text-zinc-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => (
                <tr
                  key={alert.id}
                  className="border-b border-zinc-800/50 hover:bg-zinc-800/30"
                >
                  <td className="px-4 py-3 text-sm font-medium text-zinc-100">
                    {alert.base}/{alert.target}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-300">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-medium ${
                        alert.direction === "above"
                          ? "bg-emerald-900/50 text-emerald-400"
                          : "bg-rose-900/50 text-rose-400"
                      }`}
                    >
                      {alert.direction}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm tabular-nums text-zinc-100">
                    {alert.threshold.toFixed(4)}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className="flex items-center gap-2">
                      <MiniPie
                        value={alert.triggeredAt ? 100 : 50}
                        className={
                          alert.triggeredAt
                            ? "text-emerald-400"
                            : "text-amber-400"
                        }
                      />
                      <span
                        className={
                          alert.triggeredAt
                            ? "text-emerald-400"
                            : "text-amber-400"
                        }
                      >
                        {alert.triggeredAt ? "Triggered" : "Pending"}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemove(alert.id)}
                      className="text-sm text-rose-400 hover:text-rose-300"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
