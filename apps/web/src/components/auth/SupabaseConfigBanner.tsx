"use client";

import { AlertTriangle } from "lucide-react";

export function SupabaseConfigBanner() {
  return (
    <div
      role="alert"
      className="rounded-2xl border-2 border-petepet-ink bg-petepet-butter p-4 text-sm text-petepet-ink"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-petepet-ink" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold">Supabase credentials not configured yet</p>
          <p className="text-xs leading-relaxed text-petepet-ink/85">
            Copy <code>apps/web/.env.example</code> to <code>apps/web/.env.local</code>{" "}
            and add your <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>, then restart the dev
            server.
          </p>
        </div>
      </div>
    </div>
  );
}
