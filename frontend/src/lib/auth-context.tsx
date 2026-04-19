import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { AuthResponse, MeResponse } from "shared";
import { client, setAuthToken } from "../api/client.js";

interface AuthState {
  token: string | null;
  user: MeResponse | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<MeResponse | null>(null);

  const handleAuthResponse = useCallback((response: AuthResponse) => {
    setToken(response.token);
    setAuthToken(response.token);
    setUser(response.user);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await client.auth.login({
        body: { email, password },
      });
      handleAuthResponse(response as AuthResponse);
    },
    [handleAuthResponse],
  );

  const register = useCallback(
    async (email: string, password: string, name: string) => {
      const response = await client.auth.register({
        body: { email, password, name },
      });
      handleAuthResponse(response as AuthResponse);
    },
    [handleAuthResponse],
  );

  const logout = useCallback(async () => {
    await client.auth.logout({});
    setToken(null);
    setAuthToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: token !== null,
      login,
      register,
      logout,
    }),
    [token, user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
