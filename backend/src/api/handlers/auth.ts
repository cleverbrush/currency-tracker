import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { serializeCookie, signJwt } from "@cleverbrush/auth";
import { query } from "@cleverbrush/knex-schema";
import {
  ActionResult,
  ConflictError,
  HttpError,
  UnauthorizedError,
} from "@cleverbrush/server";
import type { Knex } from "knex";
import type { AuthResponse, LoginBody, MeResponse, RegisterBody } from "shared";
import { UserDbSchema } from "../../db/schemas.js";

const scryptAsync = promisify(scrypt);

async function hashPassword(plain: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scryptAsync(plain, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = (await scryptAsync(plain, salt, 64)) as Buffer;
  const storedBuf = Buffer.from(hash, "hex");
  return timingSafeEqual(derived, storedBuf);
}

export function createAuthHandlers(db: Knex, jwtSecret: string) {
  return {
    async register(body: RegisterBody) {
      const existing = await query(db, UserDbSchema)
        .where((t) => t.email, "=", body.email)
        .first();

      if (existing) {
        throw new ConflictError("Email already registered");
      }

      const passwordHash = await hashPassword(body.password);

      const user = await query(db, UserDbSchema).insert({
        email: body.email,
        passwordHash,
        name: body.name,
      });

      if (!user) {
        throw new HttpError(500, "Failed to create user");
      }

      const token = signJwt(
        { sub: user.id, email: user.email, name: user.name },
        jwtSecret,
      );

      const cookie = serializeCookie("auth_token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "Strict",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      const response: AuthResponse = {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      };

      return ActionResult.created(response, undefined, {
        "Set-Cookie": cookie,
      });
    },

    async login(body: LoginBody) {
      const user = await query(db, UserDbSchema)
        .where((t) => t.email, "=", body.email)
        .first();

      if (!user) {
        throw new UnauthorizedError("Invalid credentials");
      }

      const valid = await verifyPassword(body.password, user.passwordHash);
      if (!valid) {
        throw new UnauthorizedError("Invalid credentials");
      }

      const token = signJwt(
        { sub: user.id, email: user.email, name: user.name },
        jwtSecret,
      );

      const cookie = serializeCookie("auth_token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "Strict",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      const response: AuthResponse = {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      };

      return ActionResult.ok(response, { "Set-Cookie": cookie });
    },

    async logout() {
      const cookie = serializeCookie("auth_token", "", {
        httpOnly: true,
        secure: true,
        sameSite: "Strict",
        path: "/",
        maxAge: 0,
      });

      return ActionResult.status(204, { "Set-Cookie": cookie });
    },

    async me(principal: { sub: string; email: string; name: string }) {
      const response: MeResponse = {
        id: principal.sub,
        email: principal.email,
        name: principal.name,
      };
      return ActionResult.ok(response);
    },
  };
}
