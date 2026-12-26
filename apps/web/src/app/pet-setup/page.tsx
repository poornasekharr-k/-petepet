import { redirect } from "next/navigation";
import { AUTH_ROUTES } from "@petepet/shared";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { PetSetupClient } from "@/components/auth/PetSetupClient";

export const dynamic = "force-dynamic";

export default async function PetSetupPage() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    redirect(AUTH_ROUTES.login);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(AUTH_ROUTES.login);
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  const metaName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : typeof user.user_metadata?.name === "string"
        ? user.user_metadata.name
        : "";

  if (!profile && !error) {
    await supabase.from("profiles").insert({
      id: user.id,
      full_name: metaName,
      email: user.email ?? null,
    });
  }

  return (
    <PetSetupClient
      fullName={profile?.full_name || metaName}
      email={profile?.email || user.email || ""}
    />
  );
}
