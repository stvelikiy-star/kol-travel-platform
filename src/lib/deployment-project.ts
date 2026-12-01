// Approved KÖL projects; never infer project identity from an arbitrary hostname.
const PRODUCTION="sggajelagfonzpovnsiz";
const QA="mphruawzozrpwcjgejhs";
type Env=Record<string,string|undefined>;
function projectForUrl(raw:string):string|null{
 try{
  const u=new URL(raw);
  if(u.username||u.password||u.search||u.hash||u.pathname!=="/")return null;
  if(u.protocol==="http:"&&["localhost","127.0.0.1"].includes(u.hostname)&&u.port==="54321")return "local";
  if(u.protocol!=="https:"||u.port)return null;
  if(u.hostname===PRODUCTION+".supabase.co")return PRODUCTION;
  if(u.hostname===QA+".supabase.co")return QA;
  return null;
 }catch{return null;}
}
// Legacy JWT claims are inspected only to detect mismatch, not to authenticate.
// Opaque keys do not disclose their project ref and require owner verification.
function keyMismatch(value:string,role:"anon"|"service_role",project:string):boolean{
 if(value.startsWith("sb_secret_"))return role!=="service_role";
 if(value.startsWith("sb_publishable_"))return role!=="anon";
 if(!value.startsWith("eyJ"))return false;
 try{
  const parts=value.split(".");
  if(parts.length!==3)return true;
  const claims=JSON.parse(Buffer.from(parts[1],"base64url").toString("utf8")) as {ref?:unknown;role?:unknown};
  if(claims.role!==role)return true;
  return project!=="local"?claims.ref!==project:typeof claims.ref==="string"&&claims.ref!==project;
 }catch{return true;}
}
export function supabaseProjectMismatch(environment:string,env:Env):boolean{
 const urls=[env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_URL].filter((x):x is string=>Boolean(x?.trim()));
 if(!urls.length)return true;
 const project=projectForUrl(urls[0]);
 if(!project||urls.some(url=>projectForUrl(url)!==project))return true;
 if(environment==="production"&&project!==PRODUCTION)return true;
 if(environment!=="production"&&project===PRODUCTION)return true;
 if(env.VERCEL_ENV==="preview"&&project!==QA)return true;
 const publicKeys=[env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,env.NEXT_PUBLIC_SUPABASE_ANON_KEY,env.SUPABASE_ANON_KEY];
 return publicKeys.some(key=>Boolean(key&&keyMismatch(key,"anon",project)))||
  Boolean(env.SUPABASE_SERVICE_ROLE_KEY&&keyMismatch(env.SUPABASE_SERVICE_ROLE_KEY,"service_role",project));
}
