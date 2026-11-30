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
