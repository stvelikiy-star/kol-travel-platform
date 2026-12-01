import {pathToFileURL} from "node:url";

// Owner-run read-only HTTPS check. No credentials, redirects, query parameters,
// cookies, or response-body logging. This is not a commercial readiness gate.
export async function checkReleaseHealth(origin,sha,environment,send=fetch){
 let target;
 try{
  target=new URL(origin);
  if(target.protocol!=="https:"||target.username||target.password||
     target.search||target.hash||target.pathname!=="/"||
     !/^[0-9a-f]{40}$/.test(sha)||!["preview","production"].includes(environment))
    return {ok:false,reason:"invalid_arguments"};
  target.pathname="/api/health";
 }catch{return {ok:false,reason:"invalid_arguments"};}
 try{
  const res=await send(target.href,{method:"GET",redirect:"manual",cache:"no-store",
   credentials:"omit",headers:{Accept:"application/json"},signal:AbortSignal.timeout(10000)});
  if(res.status===401||res.status===403)return {ok:false,reason:"protected_not_verified"};
  if(res.status!==200)return {ok:false,reason:"unexpected_http_status",status:res.status};
  if(!res.headers.get("content-type")?.toLowerCase().includes("application/json"))
   return {ok:false,reason:"invalid_health_response"};
  const body=await res.json();
  if(!body||body.service!=="kol-travel-platform"||body.releaseSha!==sha||body.commit!==sha.slice(0,12))
   return {ok:false,reason:"release_identity_mismatch"};
  if(body.status!=="ok"||body.environment!==environment||body.dataSourceMode!=="supabase"||
     body.supabaseConfigured!==true||body.demoAccessEnabled!==false||body.alcoholModuleEnabled!==false||
     body.databaseConnectivity!=="reachable"||
     (environment==="production"&&body.productionRuntimeReady!==true))
   return {ok:false,reason:"runtime_contract_mismatch"};
  if(body.operationalReadiness!=="not_verified"||body.roleSessions!=="not_checked"||
     body.transactionRpcs!=="not_checked")
   return {ok:false,reason:"unexpected_operational_readiness_claim"};
  return {ok:true,releaseSha:sha,environment,operationalReadiness:"not_verified"};
 }catch{return {ok:false,reason:"network_or_invalid_response"};}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [origin,sha,environment,...extra]=process.argv.slice(2);
 const result=extra.length?{ok:false,reason:"invalid_arguments"}:await checkReleaseHealth(origin,sha,environment);
 console.log(JSON.stringify(result));
 process.exitCode=result.ok?0:1;
}
