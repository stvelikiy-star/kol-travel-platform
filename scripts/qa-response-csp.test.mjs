import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {responseCspHeaders} from "../src/lib/security/response-csp.ts";
test("default CSP preserves report-only and scene frame exception",()=>{
 for(const route of ["/","/api/health","/not-authorized"]){
  const headers=responseCspHeaders(route,"https://example.invalid");
  assert.match(headers["Content-Security-Policy-Report-Only"],/default-src 'self'/);
  assert.match(headers["Content-Security-Policy-Report-Only"],/frame-ancestors 'none'/);
  assert.equal(headers["Content-Security-Policy"],undefined);
 }
 const scene=responseCspHeaders("/kol-stage/scene.html");
 assert.equal(scene["Content-Security-Policy"],"frame-ancestors 'self'");
 assert.match(scene["Content-Security-Policy-Report-Only"],/frame-src 'self'/);
});
test("enforcing CSP is opt-in and preserves exact scene frame policy",()=>{
 for(const route of ["/","/api/health","/not-authorized","/kol-stage/scene.html"]){
  const headers=responseCspHeaders(route,"https://example.invalid",true);
  assert.equal(headers["Content-Security-Policy-Report-Only"],undefined);
  assert.match(headers["Content-Security-Policy"],/default-src 'self'/);
  assert.ok(headers["Content-Security-Policy"].includes(route.endsWith("scene.html")?"frame-ancestors 'self'":"frame-ancestors 'none'"));
  assert.match(headers["Content-Security-Policy"],/https:\/\/example\.invalid wss:\/\/example\.invalid/);
 }
});
test("Next disables technology disclosure and proxy uses a server-side opt-in",()=>{
 assert.match(readFileSync("next.config.ts","utf8"),/poweredByHeader:\s*false/);
 assert.match(readFileSync("src/proxy.ts","utf8"),/process\.env\.KOL_CSP_ENFORCE==="true"/);
});
