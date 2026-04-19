import { createClient } from "@cleverbrush/client";
import { api } from "shared";

let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

export const client = createClient(api, {
  baseUrl: import.meta.env.VITE_API_URL ?? "",
  getToken: () => authToken,
});
