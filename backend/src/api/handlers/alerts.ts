import { query } from "@cleverbrush/knex-schema";
import { ActionResult, HttpError, NotFoundError } from "@cleverbrush/server";
import type { Knex } from "knex";
import type { Alert, CreateAlertBody } from "shared";
import { UserAlertDbSchema } from "../../db/schemas.js";

export function createAlertHandlers(db: Knex) {
  return {
    async list(userId: string) {
      const alerts = await query(db, UserAlertDbSchema)
        .where((t) => t.userId, "=", userId)
        .execute();

      const result: Alert[] = alerts.map((a) => ({
        id: a.id,
        base: a.base,
        target: a.target,
        threshold: Number(a.threshold),
        direction: a.direction as "above" | "below",
        triggeredAt:
          a.triggeredAt instanceof Date
            ? a.triggeredAt.toISOString()
            : a.triggeredAt
              ? String(a.triggeredAt)
              : undefined,
      }));
      return ActionResult.ok(result);
    },

    async create(userId: string, body: CreateAlertBody) {
      const inserted = await query(db, UserAlertDbSchema).insert({
        userId,
        base: body.base,
        target: body.target,
        threshold: body.threshold,
        direction: body.direction,
        triggeredAt: null,
      });

      if (!inserted) {
        throw new HttpError(500, "Failed to create alert");
      }

      const result: Alert = {
        id: inserted.id,
        base: inserted.base,
        target: inserted.target,
        threshold: Number(inserted.threshold),
        direction: inserted.direction as "above" | "below",
        triggeredAt: undefined,
      };
      return ActionResult.created(result);
    },

    async remove(userId: string, id: string) {
      const alert = await query(db, UserAlertDbSchema)
        .where((t) => t.id, "=", id)
        .where((t) => t.userId, "=", userId)
        .first();

      if (!alert) {
        throw new NotFoundError("Alert not found");
      }

      await query(db, UserAlertDbSchema)
        .where((t) => t.id, "=", id)
        .delete();

      return ActionResult.noContent();
    },
  };
}
