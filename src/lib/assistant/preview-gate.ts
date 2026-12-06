import "server-only";
import { isSupabaseMode } from "@/lib/data/data-source";

// Staff-only evaluation, with exact hosted QA and disposable loopback allowlists.
export function isAssistantPreviewEnabled(): boolean {
  if (!isSupabaseMode() || process.env.KOL_ASSISTANT_PREVIEW_ENABLED !== "true") return false;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  return (process.env.VERCEL_ENV === "preview" && url === "https://mphruawzozrpwcjgejhs.supabase.co") ||
    (process.env.KOL_DEPLOYMENT_ENV === "staging" && !process.env.VERCEL_ENV &&
      (url === "http://127.0.0.1:54321" || url === "http://localhost:54321"));
}

// Production access is independently opt-in, scoped to the KÖL production database.
// All callers must authenticate a staff role before exposing or returning search results.
export function isAssistantStaffSearchEnabled(): boolean {
  if (isAssistantPreviewEnabled()) return true;
  return isSupabaseMode() && process.env.VERCEL_ENV === "production" &&
    process.env.KOL_ASSISTANT_STAFF_LIVE_ENABLED === "true" &&
    process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") === "https://sggajelagfonzpovnsiz.supabase.co";
}


// Client search is enabled independently and still requires an authenticated client.
export function isAssistantClientSearchEnabled():boolean {
 if(isAssistantPreviewEnabled()&&process.env.KOL_ASSISTANT_CLIENT_PREVIEW_ENABLED==="true")return true;
 return isSupabaseMode() && process.env.VERCEL_ENV==="production" &&
  process.env.KOL_ASSISTANT_CLIENT_SEARCH_ENABLED==="true" &&
  process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"")==="https://sggajelagfonzpovnsiz.supabase.co";
}
