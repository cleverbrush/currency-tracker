import { useCallback, useEffect, useState } from "react";
import type { WatchlistItem } from "shared";
import { client } from "../../api/client.js";
import { Sparkline } from "../../components/charts.js";

export function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [addBase, setAddBase] = useState("");
  const [addTarget, setAddTarget] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      const data = (await client.watchlist.list({})) as WatchlistItem[];
      setItems(data);
    } catch (err) {
      console.error("Failed to fetch watchlist:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleAdd = async () => {
    if (!addBase || !addTarget) return;
    try {
      await client.watchlist.add({
        body: { base: addBase, target: addTarget },
      });
      setAddBase("");
      setAddTarget("");
      setShowAdd(false);
      fetchItems();
    } catch (err) {
      console.error("Failed to add pair:", err);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await client.watchlist.remove({ params: { id } });
      fetchItems();
    } catch (err) {
      console.error("Failed to remove pair:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-zinc-400">Loading watchlist...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Watchlist</h1>
          <p className="text-sm text-zinc-400">Your tracked currency pairs</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="rounded-md bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500"
        >
          Add Pair
        </button>
      </div>

      {showAdd && (
        <div className="flex gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <input
            type="text"
            placeholder="Base (e.g. EUR)"
            value={addBase}
            onChange={(e) => setAddBase(e.target.value.toUpperCase())}
            className="flex-1 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-cyan-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Target (e.g. USD)"
            value={addTarget}
            onChange={(e) => setAddTarget(e.target.value.toUpperCase())}
            className="flex-1 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-cyan-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
          >
            Add
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className="text-center text-zinc-400">
          No pairs in your watchlist yet. Add some to get started.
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
                  Trend
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">
                  Added
                </th>
                <th className="px-4 py-3 text-right text-sm font-medium text-zinc-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-zinc-800/50 hover:bg-zinc-800/30"
                >
                  <td className="px-4 py-3 text-sm font-medium text-zinc-100">
                    {item.base}/{item.target}
                  </td>
                  <td className="px-4 py-3 text-cyan-400">
                    <Sparkline values={[50, 60, 55, 70, 65, 80]} />
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-400">
                    {new Date(item.addedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="text-sm text-rose-400 hover:text-rose-300"
                    >
                      Remove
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
