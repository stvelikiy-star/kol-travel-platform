import { NextResponse } from "next/server";
import {getDeploymentEnvironment} from "@/lib/deployment-safety";
import {selfRegistrationAvailable} from "@/lib/auth/public-auth-response";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { completeClientOnboarding } from "@/lib/data/client-onboarding-supabase";
import { sanitizeLoginNextPath } from "@/lib/auth/login-redirect";

const onboardingCookie = "kol_client_onboarding";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = sanitizeLoginNextPath(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  const supabase = await createSupabaseServerClient();
  if (!supabase || !code) return NextResponse.redirect(new URL(`/login?error=auth_unavailable&next=${encodeURIComponent(next)}`, url));

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL(`/login?error=link_invalid&next=${encodeURIComponent(next)}`, url));

  const { data: userResult } = await supabase.auth.getUser();
  const user = userResult.user;
  if (!user) return NextResponse.redirect(new URL(`/login?error=auth_unavailable&next=${encodeURIComponent(next)}`, url));

  // Recovery and verified-email links manage only the same Auth identity.
  // A password reset must never start client onboarding or change a role.
  if (next === "/account/security" || next.startsWith("/account/security?")) {
    (await cookies()).delete(onboardingCookie);
    return NextResponse.redirect(new URL(next, url));
  }

  // Existing accounts (including staff/admins) must never be re-onboarded as
  // clients simply because they followed an Auth email link.
  const { data: existingRoles, error: rolesError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .limit(1);
  if (rolesError) {
    return NextResponse.redirect(new URL("/not-authorized", url));
  }
  if (existingRoles?.length) {
    (await cookies()).delete(onboardingCookie);
    return NextResponse.redirect(new URL(next, url));
  }

  // A previously issued link must not bypass the Production registration flag.
  if(!selfRegistrationAvailable(getDeploymentEnvironment())){
    (await cookies()).delete(onboardingCookie);
    return NextResponse.redirect(new URL("/profile-required",url));
  }

  const metadata = user.user_metadata ?? {};
  const cookieStore = await cookies();
  const pendingCookie = cookieStore.get(onboardingCookie)?.value;
  let pending: { fullName?: string; phone?: string; locale?: string } = {};
  if (pendingCookie) {
    try {
      const parsed = JSON.parse(decodeURIComponent(pendingCookie)) as unknown;
      if (parsed && typeof parsed === "object") pending = parsed as typeof pending;
    } catch {
      pending = {};
    }
  }
  const onboarding = await completeClientOnboarding({
    fullName: typeof metadata.full_name === "string" && metadata.full_name.trim() ? metadata.full_name : pending.fullName || "",
    phone: typeof metadata.phone === "string" && metadata.phone.trim() ? metadata.phone : pending.phone || "",
    locale: typeof metadata.locale === "string" && metadata.locale.trim() ? metadata.locale : pending.locale || "ru",
    requestId: `onboarding-${user.id}`
  });

  cookieStore.delete(onboardingCookie);

  if (!onboarding.ok) return NextResponse.redirect(new URL(`/profile-required?onboarding=${encodeURIComponent(onboarding.code)}`, url));
  return NextResponse.redirect(new URL(next, url));
}
