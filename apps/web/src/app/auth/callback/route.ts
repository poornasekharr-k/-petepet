import { NextResponse, type NextRequest } from "next/server";
import { AUTH_ROUTES } from "@petepet/shared";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? AUTH_ROUTES.petSetup;
  const safeNext = next === AUTH_ROUTES.resetPassword ? AUTH_ROUTES.resetPassword : AUTH_ROUTES.petSetup;

  if (!code) {
    return NextResponse.redirect(
      `${origin}${AUTH_ROUTES.login}?error=${encodeURIComponent("Missing authentication code.")}`
    );
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(
      `${origin}${AUTH_ROUTES.login}?error=${encodeURIComponent("Supabase is not configured.")}`
    );
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(
      `${origin}${AUTH_ROUTES.login}?error=${encodeURIComponent(error.message)}`
    );
  }

  return NextResponse.redirect(`${origin}${safeNext}`);
}
