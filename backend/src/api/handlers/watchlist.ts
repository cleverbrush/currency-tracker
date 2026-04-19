import { query } from "@cleverbrush/knex-schema";
import {
  ActionResult,
  ConflictError,
  HttpError,
  NotFoundError,
} from "@cleverbrush/server";
import type { Knex } from "knex";
import type { AddWatchlistBody, WatchlistItem } from "shared";
import { WatchlistItemDbSchema } from "../../db/schemas.js";

export function createWatchlistHandlers(db: Knex) {
  return {
    async list(userId: string) {
      const items = await query(db, WatchlistItemDbSchema)
        .where((t) => t.userId, "=", userId)
        .execute();

      const result: WatchlistItem[] = items.map((i) => ({
        id: i.id,
        base: i.base,
        target: i.target,
        addedAt:
          i.addedAt instanceof Date
            ? i.addedAt.toISOString()
            : String(i.addedAt),
      }));
      return ActionResult.ok(result);
    },

    async add(userId: string, body: AddWatchlistBody) {
      const existing = await query(db, WatchlistItemDbSchema)
        .where((t) => t.userId, "=", userId)
        .where((t) => t.base, "=", body.base)
        .where((t) => t.target, "=", body.target)
        .first();

      if (existing) {
        throw new ConflictError("Pair already in watchlist");
      }

      const inserted = await query(db, WatchlistItemDbSchema).insert({
        userId,
        base: body.base,
        target: body.target,
      });

      if (!inserted) {
        throw new HttpError(500, "Failed to add item");
      }

      const result: WatchlistItem = {
        id: inserted.id,
        base: inserted.base,
        target: inserted.target,
        addedAt:
          inserted.addedAt instanceof Date
            ? inserted.addedAt.toISOString()
            : String(inserted.addedAt),
      };
      return ActionResult.created(result);
    },

    async remove(userId: string, id: string) {
      const item = await query(db, WatchlistItemDbSchema)
        .where((t) => t.id, "=", id)
        .where((t) => t.userId, "=", userId)
        .first();

      if (!item) {
        throw new NotFoundError("Item not found");
      }

      await query(db, WatchlistItemDbSchema)
        .where((t) => t.id, "=", id)
        .delete();

      return ActionResult.noContent();
    },
  };
}
