import dotenv from "dotenv";
import { DEFAULT_API_PORT } from "@petepet/shared";

dotenv.config({ quiet: true });

export interface ServerEnv {
  nodeEnv: string;
  port: number;
  corsOrigins: string[];
  supabaseUrl: string | null;
  supabasePublishableKey: string | null;
}

function parsePort(raw: string | undefined): number {
  if (!raw) {
    return DEFAULT_API_PORT;
  }

  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed <= 0 || parsed > 65535) {
    return DEFAULT_API_PORT;
  }

  return parsed;
}

function parseCorsOrigins(raw: string | undefined): string[] {
  if (!raw || raw.trim() === "") {
    return [
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "http://localhost:8081",
    ];
  }

  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

export function loadServerEnv(): ServerEnv {
  return {
    nodeEnv: process.env.NODE_ENV ?? "development",
    port: parsePort(process.env.PORT),
    corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
    supabaseUrl: process.env.SUPABASE_URL?.trim() || null,
    supabasePublishableKey:
      process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ||
      process.env.SUPABASE_ANON_KEY?.trim() ||
      null,
  };
}
