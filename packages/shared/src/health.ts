import type { HealthCheckResponse } from "@petepet/types";
import { HEALTH_ENDPOINT_PATH } from "./constants";

export function buildHealthUrl(baseUrl: string): string {
  const trimmed = baseUrl.replace(/\/+$/, "");
  return `${trimmed}${HEALTH_ENDPOINT_PATH}`;
}

export function isHealthCheckResponse(value: unknown): value is HealthCheckResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    (candidate.status === "ok" || candidate.status === "degraded" || candidate.status === "error") &&
    typeof candidate.service === "string" &&
    typeof candidate.version === "string" &&
    typeof candidate.environment === "string" &&
    typeof candidate.timestamp === "string" &&
    typeof candidate.uptimeSeconds === "number"
  );
}

export async function fetchBackendHealth(baseUrl: string): Promise<HealthCheckResponse> {
  const response = await fetch(buildHealthUrl(baseUrl), {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  const payload: unknown = await response.json();
  if (!isHealthCheckResponse(payload)) {
    throw new Error("Health check returned an unexpected payload shape.");
  }

  return payload;
}
