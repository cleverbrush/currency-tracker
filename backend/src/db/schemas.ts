import {
  boolean,
  date,
  number,
  object,
  string,
} from "@cleverbrush/knex-schema";

export const UserDbSchema = object({
  id: string().hasColumnName("id"),
  email: string().hasColumnName("email"),
  passwordHash: string().hasColumnName("password_hash"),
  name: string().hasColumnName("name"),
  createdAt: date().hasColumnName("created_at"),
}).hasTableName("users");

export const CurrencyDbSchema = object({
  code: string().hasColumnName("code"),
  name: string().hasColumnName("name"),
}).hasTableName("currencies");

export const RateSnapshotDbSchema = object({
  id: string().hasColumnName("id"),
  base: string().hasColumnName("base"),
  target: string().hasColumnName("target"),
  rate: number().hasColumnName("rate"),
  fetchedAt: date().hasColumnName("fetched_at"),
}).hasTableName("rate_snapshots");

export const WatchlistItemDbSchema = object({
  id: string().hasColumnName("id"),
  userId: string().hasColumnName("user_id"),
  base: string().hasColumnName("base"),
  target: string().hasColumnName("target"),
  addedAt: date().hasColumnName("added_at"),
}).hasTableName("watchlist_items");

export const UserAlertDbSchema = object({
  id: string().hasColumnName("id"),
  userId: string().hasColumnName("user_id"),
  base: string().hasColumnName("base"),
  target: string().hasColumnName("target"),
  threshold: number().hasColumnName("threshold"),
  direction: string().hasColumnName("direction"),
  triggeredAt: date().optional().hasColumnName("triggered_at"),
  createdAt: date().hasColumnName("created_at"),
}).hasTableName("user_alerts");

export const SchedulerJobDbSchema = object({
  id: string().hasColumnName("id"),
  schedule: string().hasColumnName("schedule"),
  lastRunAt: date().optional().hasColumnName("last_run_at"),
  enabled: boolean().hasColumnName("enabled"),
}).hasTableName("scheduler_jobs");

export const SchedulerJobInstanceDbSchema = object({
  id: string().hasColumnName("id"),
  jobId: string().hasColumnName("job_id"),
  startedAt: date().hasColumnName("started_at"),
  finishedAt: date().optional().hasColumnName("finished_at"),
  status: string().hasColumnName("status"),
  error: string().optional().hasColumnName("error"),
}).hasTableName("scheduler_job_instances");
