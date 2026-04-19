import { Field, useSchemaForm } from "@cleverbrush/react-form";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ConvertBody, type ConvertResponse } from "shared";
import { client } from "../../api/client.js";

export function ConverterPage() {
  const form = useSchemaForm(ConvertBody);
  const [result, setResult] = useState<ConvertResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const validation = await form.submit();
    if (!validation.valid || !validation.object) return;

    setLoading(true);
    setError(null);

    try {
      const data = (await client.rates.convert({
        body: validation.object,
      })) as ConvertResponse;
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = () => {
    const current = form.getValue();
    form.setValue({
      from: current.to,
      to: current.from,
      amount: current.amount,
    });
    setResult(null);
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Currency Converter</h1>
        <p className="text-sm text-zinc-400">
          Convert between currencies at live rates
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 backdrop-blur-sm">
        <div className="space-y-4">
          <Field
            forProperty={(t) => t.from}
            form={form}
            label="From"
            name="from"
            fieldProps={{
              placeholder: "USD",
            }}
          />

          <div className="flex justify-center">
            <motion.button
              type="button"
              onClick={handleSwap}
              whileTap={{ rotate: 180 }}
              className="rounded-full border border-zinc-700 p-2 text-zinc-400 hover:border-cyan-500 hover:text-cyan-400"
            >
              ⇅
            </motion.button>
          </div>

          <Field
            forProperty={(t) => t.to}
            form={form}
            label="To"
            name="to"
            fieldProps={{
              placeholder: "EUR",
            }}
          />

          <Field
            forProperty={(t) => t.amount}
            form={form}
            label="Amount"
            name="amount"
            fieldProps={{
              placeholder: "100",
              min: 0,
              step: 0.01,
            }}
          />
        </div>

        {error && (
          <div className="mt-4 rounded-md bg-rose-900/50 p-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="mt-6 w-full rounded-md bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500 disabled:opacity-50"
        >
          {loading ? "Converting..." : "Convert"}
        </button>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="rounded-xl border border-cyan-800/50 bg-cyan-950/30 p-6 backdrop-blur-sm"
          >
            <div className="text-center">
              <div className="text-sm text-zinc-400">
                {result.amount} {result.from} =
              </div>
              <div className="mt-1 text-3xl font-bold tabular-nums text-cyan-400">
                {result.result.toFixed(2)} {result.to}
              </div>
              <div className="mt-2 text-xs text-zinc-500">
                Rate: 1 {result.from} = {result.rate.toFixed(6)} {result.to}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
