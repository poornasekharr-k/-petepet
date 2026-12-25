import { createClient } from "@supabase/supabase-js";
import { Router, type Response } from "express";
import type { ApiErrorResponse, UserProfile } from "@petepet/types";
import type { ServerEnv } from "../config/env";
import {
  createRequireAuth,
  type AuthenticatedRequest,
} from "../middleware/auth";

export function createMeRouter(env: ServerEnv): Router {
  const router = Router();
  const requireAuth = createRequireAuth(env);

  router.get(
    "/",
    requireAuth,
    async (
      req: AuthenticatedRequest,
      res: Response<{ profile: UserProfile } | ApiErrorResponse>
    ) => {
      if (!env.supabaseUrl || !env.supabasePublishableKey || !req.authUser) {
        res.status(401).json({
          error: { code: "UNAUTHORIZED", message: "Authentication required." },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const supabase = createClient(
        env.supabaseUrl,
        env.supabasePublishableKey,
        {
          global: {
            headers: {
              Authorization: `Bearer ${req.authUser.accessToken}`,
            },
          },
          auth: { persistSession: false, autoRefreshToken: false },
        }
      );

      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, avatar_url, created_at, updated_at")
        .eq("id", req.authUser.id)
        .maybeSingle();

      if (error) {
        res.status(500).json({
          error: { code: "PROFILE_FETCH_FAILED", message: error.message },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      if (!data) {
        res.status(404).json({
          error: { code: "PROFILE_NOT_FOUND", message: "User profile not found." },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      res.status(200).json({
        profile: {
          id: data.id,
          fullName: data.full_name,
          email: data.email,
          avatarUrl: data.avatar_url,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        },
      });
    }
  );

  return router;
}
