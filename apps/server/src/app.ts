import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { APP_INFO, HEALTH_ENDPOINT_PATH } from "@petepet/shared";
import type { ApiErrorResponse } from "@petepet/types";
import {loadServerEnv, type ServerEnv} from "./config/env";
import { createHealthRouter } from "./routes/health";
import { createMeRouter } from "./routes/me";
import { createPetsRouter } from "./routes/pets";
import { createMiraRouter } from "./routes/mira";

export function createApp(env: ServerEnv): express.Express {
  const app = express();

  app.disable("x-powered-by");

  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    })
  );

  app.use(express.json());

  app.get("/", (_req: Request, res: Response) => {
    res.status(200).json({
      name: APP_INFO.name,
      tagline: APP_INFO.tagline,
      phase: APP_INFO.phase,
      health: HEALTH_ENDPOINT_PATH,
    });
  });

  const healthRouter = createHealthRouter(env.nodeEnv);
  app.use("/health", healthRouter);
  app.use(HEALTH_ENDPOINT_PATH, healthRouter);

  app.use("/api/me", createMeRouter(env));
  app.use("/api/pets", createPetsRouter(env));
  app.use("/api/mira", createMiraRouter(env));

  app.use((_req: Request, res: Response<ApiErrorResponse>) => {
    res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "The requested endpoint does not exist.",
      },
      timestamp: new Date().toISOString(),
    });
  });

  app.use(
    (err: unknown, _req: Request, res: Response<ApiErrorResponse>, _next: NextFunction) => {
      console.error("[petepet-server] Request failed", err instanceof Error ? err.name : "Unknown");
      res.status(500).json({
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "An unexpected server error occurred.",
        },
        timestamp: new Date().toISOString(),
      });
    }
  );

  return app;
}

export default createApp(loadServerEnv());
