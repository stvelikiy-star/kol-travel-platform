import {test} from "node:test";
import assert from "node:assert/strict";
import {checkReleaseHealth} from "./check-release-health.mjs";
const origin="https://fixture.example.invalid";
const sha="0123456789abcdef0123456789abcdef01234567";
const good={service:"kol-travel-platform",releaseSha:sha,commit:sha.slice(0,12),status:"ok",environment:"production",dataSourceMode:"supabase",supabaseConfigured:true,demoAccessEnabled:false,alcoholModuleEnabled:false,databaseConnectivity:"reachable",productionRuntimeReady:true,operationalReadiness:"not_verified",roleSessions:"not_checked",transactionRpcs:"not_checked"};
const response=(body=good,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json"}});
test("one read-only request checks the exact release without claiming commercial readiness",async()=>{
 let calls=0;
 const r=await checkReleaseHealth(origin,sha,"production",async(url,options)=>{
  calls++;assert.equal(url,origin+"/api/health");assert.equal(options.method,"GET");assert.equal(options.redirect,"manual");assert.equal(options.credentials,"omit");assert.deepEqual(options.headers,{Accept:"application/json"});return response();
 });
 assert.equal(calls,1);assert.deepEqual(r,{ok:true,releaseSha:sha,environment:"production",operationalReadiness:"not_verified"});
});
test("invalid arguments do not contact any server",async()=>{
 for(const [u,s,e] of [["http://fixture.example.invalid",sha,"production"],[origin+"?token=fixture",sha,"production"],["https://name:fixture@fixture.example.invalid",sha,"production"],[origin+"/other",sha,"production"],[origin,"short","production"],[origin,sha,"local"]]){
  assert.deepEqual(await checkReleaseHealth(u,s,e,()=>{throw Error("must not call")}),{ok:false,reason:"invalid_arguments"});
 }
});
test("protected, stale, mock, unreachable and unsafe deployments never pass",async()=>{
 for(const [payload,status] of [[good,401],[good,403],[good,302],[good,503],[{...good,releaseSha:"a".repeat(40)},200],[{...good,dataSourceMode:"mock"},200],[{...good,databaseConnectivity:"unreachable"},200],[{...good,productionRuntimeReady:false},200],[{...good,demoAccessEnabled:true},200],[{...good,operationalReadiness:"verified"},200]]){
  assert.equal((await checkReleaseHealth(origin,sha,"production",async()=>response(payload,status))).ok,false);
 }
 assert.deepEqual(await checkReleaseHealth(origin,sha,"production",async()=>{throw Error("synthetic private exception")}),{ok:false,reason:"network_or_invalid_response"});
 assert.equal((await checkReleaseHealth(origin,sha,"preview",async()=>response({...good,environment:"preview",productionRuntimeReady:false}))).ok,true);
});
