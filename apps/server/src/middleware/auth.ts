import { createClient } from "@supabase/supabase-js";
import type { NextFunction, Request, Response } from "express";
import type { ApiErrorResponse } from "@petepet/types";
import type { ServerEnv } from "../config/env";

export interface AuthenticatedRequest extends Request {
  authUser?: {
    id: string;
    email: string | null;
    accessToken: string;
  };
}

export function createRequireAuth(env: ServerEnv) {
  return async function requireAuth(
    req: AuthenticatedRequest,
    res: Response<ApiErrorResponse>,
    next: NextFunction
  ) {
    if (!env.supabaseUrl || !env.supabasePublishableKey) {
      res.status(503).json({
        error: {
          code: "AUTH_NOT_CONFIGURED",
          message:
            "Supabase credentials are not configured on the backend server yet.",
        },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length).trim()
      : null;

    if (!token) {
      res.status(401).json({
        error: {
          code: "UNAUTHORIZED",
          message: "Missing bearer authorization token.",
        },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const supabase = createClient(env.supabaseUrl, env.supabasePublishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      res.status(401).json({
        error: {
          code: "INVALID_TOKEN",
          message: "Invalid or expired authentication token.",
        },
        timestamp: new Date().toISOString(),
      });
      return;
    }

    req.authUser = {
      id: data.user.id,
      email: data.user.email ?? null,
      accessToken: token,
    };

    next();
  };
}
