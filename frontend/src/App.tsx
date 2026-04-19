import { Link, Route, Routes, useLocation } from "react-router-dom";
import { ProtectedRoute } from "./components/protected-route.js";
import { AlertsPage } from "./features/alerts/alerts-page.js";
import { LoginPage } from "./features/auth/login-page.js";
import { RegisterPage } from "./features/auth/register-page.js";
import { ConverterPage } from "./features/converter/converter-page.js";
import { DashboardPage } from "./features/dashboard/dashboard-page.js";
import { PairDetailPage } from "./features/pair-detail/pair-detail-page.js";
import { WatchlistPage } from "./features/watchlist/watchlist-page.js";
import { useAuth } from "./lib/auth-context.js";

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link
      to={to}
      className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        active
          ? "bg-zinc-800 text-cyan-400"
          : "text-zinc-400 hover:text-zinc-200"
      }`}
    >
      {children}
    </Link>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <nav className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-lg font-bold text-cyan-400">
              CurrencyTracker
            </Link>
            <div className="flex gap-1">
              <NavLink to="/">Dashboard</NavLink>
              <NavLink to="/converter">Converter</NavLink>
              {isAuthenticated && (
                <>
                  <NavLink to="/watchlist">Watchlist</NavLink>
                  <NavLink to="/alerts">Alerts</NavLink>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-zinc-400">
                  {user?.name ?? user?.email}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-md bg-zinc-800 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-700"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-md px-3 py-1.5 text-sm text-zinc-300 hover:text-zinc-100"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-md bg-cyan-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-cyan-500"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div>
  );
}

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/pair/:base/:target" element={<PairDetailPage />} />
        <Route path="/converter" element={<ConverterPage />} />
        <Route
          path="/watchlist"
          element={
            <ProtectedRoute>
              <WatchlistPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/alerts"
          element={
            <ProtectedRoute>
              <AlertsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </Layout>
  );
}
