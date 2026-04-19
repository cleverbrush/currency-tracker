import { env, parseEnv } from "@cleverbrush/env";
import { number, string } from "@cleverbrush/schema";

const configDescriptor = {
  port: env("PORT", number().coerce().default(3001)),
  databaseUrl: env("DATABASE_URL", string()),
  jwtSecret: env("JWT_SECRET", string().minLength(32)),
  jwtExpiresIn: env("JWT_EXPIRES_IN", string().default("7d")),
  pollIntervalMinutes: env(
    "POLL_INTERVAL_MINUTES",
    number().coerce().default(1),
  ),
  frankfurterBaseUrl: env(
    "FRANKFURTER_BASE_URL",
    string().default("https://api.frankfurter.app"),
  ),
  corsOrigin: env("CORS_ORIGIN", string().default("http://localhost:5173")),
};

export type Config = {
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  pollIntervalMinutes: number;
  frankfurterBaseUrl: string;
  corsOrigin: string;
};

export function loadConfig(): Config {
  return parseEnv(configDescriptor) as Config;
}
