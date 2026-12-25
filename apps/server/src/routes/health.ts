import { Router, type Request, type Response } from "express";
import { APP_INFO } from "@petepet/shared";
import type { HealthCheckResponse } from "@petepet/types";

export function createHealthRouter(environment: string): Router {
  const router = Router();

  const handleHealth = (_req: Request, res: Response<HealthCheckResponse>) => {
    const payload: HealthCheckResponse = {
      status: "ok",
      service: "petepet-server",
      version: APP_INFO.version,
      environment,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Number(process.uptime().toFixed(2)),
    };

    res.status(200).json(payload);
  };

  router.get("/", handleHealth);

  return router;
}
