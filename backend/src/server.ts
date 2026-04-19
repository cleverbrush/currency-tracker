import { jwtScheme } from "@cleverbrush/auth";
import { ServerBuilder } from "@cleverbrush/server";
import { serveAsyncApi, serveOpenApi } from "@cleverbrush/server-openapi";
import type { Config } from "./config.js";

export function createServer(config: Config) {
  const server = new ServerBuilder();

  server.useAuthentication({
    defaultScheme: "jwt",
    schemes: [
      jwtScheme({
        secret: config.jwtSecret,
        mapClaims: (claims: Record<string, unknown>) => ({
          sub: claims.sub as string,
          email: claims.email as string,
          name: claims.name as string,
        }),
      }),
    ],
  });

  server.useAuthorization();

  serveOpenApi({
    server,
    info: {
      title: "Currency Exchange API",
      version: "1.0.0",
      description:
        "Real-time currency exchange rates, conversion, watchlists, and alerts",
    },
  });

  serveAsyncApi({
    server,
    info: {
      title: "Currency Exchange WebSocket API",
      version: "1.0.0",
      description: "Live rate streaming and alert notifications",
    },
  });

  return server;
}
