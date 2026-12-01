function cspSourceForSupabase(raw?: string) {
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return "";
    return url.origin + " " + url.origin.replace(/^https:/, "wss:");
  } catch {
    return "";
  }
}

function buildCsp(pathname: string, supabaseUrl?: string) {
  const supabase = cspSourceForSupabase(supabaseUrl);
  return [
    "default-src 'self'",
    // Next hydration and the preserved static /kol-stage/scene.html use inline JS.
    // Report-only first: tighten using real browser violation reports.
    "script-src 'self' 'unsafe-inline' blob:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co " + supabase,
    "frame-src 'self'",
    "frame-ancestors " + (pathname === "/kol-stage/scene.html" ? "'self'" : "'none'"),
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join("; ");
}

// Default remains report-only. Enforcing is an explicit, server-side opt-in.
export function responseCspHeaders(pathname:string,supabaseUrl?:string,enforce=false):Record<string,string> {
 const policy=buildCsp(pathname,supabaseUrl);
 if(enforce)return {"Content-Security-Policy":policy};
 const headers:Record<string,string>={"Content-Security-Policy-Report-Only":policy};
 if(pathname==="/kol-stage/scene.html")headers["Content-Security-Policy"]="frame-ancestors 'self'";
 return headers;
}
