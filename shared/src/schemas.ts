import {
  array,
  type InferType,
  number,
  object,
  record,
  string,
  union,
} from "@cleverbrush/schema";

// ── Principal (JWT payload) ─────────────────────────────────────────────
export const PrincipalSchema = object({
  sub: string(),
  email: string(),
  name: string(),
});
export type Principal = InferType<typeof PrincipalSchema>;

// ── Auth ────────────────────────────────────────────────────────────────
export const RegisterBody = object({
  email: string().email(),
  password: string().minLength(8),
  name: string().minLength(1),
});
export type RegisterBody = InferType<typeof RegisterBody>;

export const LoginBody = object({
  email: string().email(),
  password: string().minLength(1),
});
export type LoginBody = InferType<typeof LoginBody>;

export const AuthResponse = object({
  token: string(),
  user: object({ id: string().uuid(), email: string(), name: string() }),
}).schemaName("AuthResponse");
export type AuthResponse = InferType<typeof AuthResponse>;

export const MeResponse = object({
  id: string().uuid(),
  email: string(),
  name: string(),
}).schemaName("MeResponse");
export type MeResponse = InferType<typeof MeResponse>;

// ── Currencies ──────────────────────────────────────────────────────────
export const CurrencySchema = object({
  code: string(),
  name: string(),
}).schemaName("Currency");
export type Currency = InferType<typeof CurrencySchema>;

// ── Rates ───────────────────────────────────────────────────────────────
export const LatestRatesResponse = object({
  base: string(),
  date: string(),
  rates: record(string(), number()),
}).schemaName("LatestRatesResponse");
export type LatestRatesResponse = InferType<typeof LatestRatesResponse>;

export const HistoryPoint = object({
  date: string(),
  rate: number(),
}).schemaName("HistoryPoint");
export type HistoryPoint = InferType<typeof HistoryPoint>;

export const HistoryResponse = object({
  base: string(),
  target: string(),
  points: array(HistoryPoint),
}).schemaName("HistoryResponse");
export type HistoryResponse = InferType<typeof HistoryResponse>;

export const ConvertBody = object({
  from: string(),
  to: string(),
  amount: number().positive(),
});
export type ConvertBody = InferType<typeof ConvertBody>;

export const ConvertResponse = object({
  from: string(),
  to: string(),
  amount: number(),
  result: number(),
  rate: number(),
}).schemaName("ConvertResponse");
export type ConvertResponse = InferType<typeof ConvertResponse>;

// ── Watchlist ───────────────────────────────────────────────────────────
export const WatchlistItem = object({
  id: string().uuid(),
  base: string(),
  target: string(),
  addedAt: string(),
}).schemaName("WatchlistItem");
export type WatchlistItem = InferType<typeof WatchlistItem>;

export const AddWatchlistBody = object({
  base: string(),
  target: string(),
});
export type AddWatchlistBody = InferType<typeof AddWatchlistBody>;

// ── Alerts ──────────────────────────────────────────────────────────────
export const AlertSchema = object({
  id: string().uuid(),
  base: string(),
  target: string(),
  threshold: number().positive(),
  direction: union(string("above")).or(string("below")),
  triggeredAt: string().optional(),
}).schemaName("Alert");
export type Alert = InferType<typeof AlertSchema>;

export const CreateAlertBody = object({
  base: string(),
  target: string(),
  threshold: number().positive(),
  direction: union(string("above")).or(string("below")),
});
export type CreateAlertBody = InferType<typeof CreateAlertBody>;

// ── WebSocket payloads ──────────────────────────────────────────────────
export const LiveRateMessage = object({
  base: string(),
  target: string(),
  rate: number(),
  timestamp: string(),
}).schemaName("LiveRateMessage");
export type LiveRateMessage = InferType<typeof LiveRateMessage>;

export const LiveSubscribeMessage = object({
  pairs: array(string()).minLength(1),
}).schemaName("LiveSubscribeMessage");
export type LiveSubscribeMessage = InferType<typeof LiveSubscribeMessage>;

export const AlertTriggerMessage = object({
  alertId: string(),
  base: string(),
  target: string(),
  rate: number(),
  threshold: number(),
  direction: string(),
  timestamp: string(),
}).schemaName("AlertTriggerMessage");
export type AlertTriggerMessage = InferType<typeof AlertTriggerMessage>;
