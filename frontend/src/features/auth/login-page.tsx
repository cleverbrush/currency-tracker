import { Field, useSchemaForm } from "@cleverbrush/react-form";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LoginBody } from "shared";
import { Sparkline } from "../../components/charts.js";
import { useAuth } from "../../lib/auth-context.js";

export function LoginPage() {
  const form = useSchemaForm(LoginBody);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const result = await form.submit();
    if (!result.valid || !result.object) return;

    setLoading(true);
    setError(null);

    try {
      await login(result.object.email, result.object.password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 items-center justify-center bg-zinc-950 lg:flex">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-cyan-400">
            Currency Exchange
          </h1>
          <p className="mt-4 text-lg text-zinc-400">
            Real-time rates, alerts & portfolio tracking
          </p>
          <div className="mt-8">
            <Sparkline
              values={[10, 30, 25, 50, 45, 70, 65, 80, 75, 90]}
              width={320}
              height={80}
              color="#22d3ee"
            />
          </div>
        </div>
      </div>
      <div className="flex w-full items-center justify-center bg-zinc-900 lg:w-1/2">
        <div className="w-full max-w-md space-y-6 px-8">
          <div>
            <h2 className="text-2xl font-bold text-zinc-100">Sign in</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Enter your credentials to continue
            </p>
          </div>

          {error && (
            <div className="rounded-md bg-rose-900/50 p-3 text-sm text-rose-300">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <Field
              forProperty={(t) => t.email}
              form={form}
              label="Email"
              name="email"
              fieldProps={{
                placeholder: "you@example.com",
                autoComplete: "email",
              }}
            />
            <Field
              forProperty={(t) => t.password}
              form={form}
              variant="password"
              label="Password"
              name="password"
              fieldProps={{
                placeholder: "••••••••",
                autoComplete: "current-password",
              }}
            />
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="w-full rounded-md bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <p className="text-center text-sm text-zinc-400">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="text-cyan-400 hover:text-cyan-300">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
