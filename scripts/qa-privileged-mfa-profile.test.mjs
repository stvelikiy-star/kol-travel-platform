import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const profile=readFileSync("src/lib/auth/profile.ts","utf8");
const policy=readFileSync("src/lib/auth/mfa-policy.ts","utf8");
test("privileged profiles check the database actor gate before returning",()=>{
  const start=profile.indexOf("if (isPrivilegedRole(profile.role))");
  const call=profile.indexOf('supabase.rpc("kol_active_actor_v1")',start);
  const success=profile.indexOf("return { ok: true, data: profile }",start);
  assert.ok(start>=0 && call>start && success>call);
  assert.match(profile.slice(call,success),/guardError \|\| typeof allowed !== "boolean"/);
  assert.match(profile.slice(call,success),/if \(!allowed\)/);
  assert.match(profile.slice(call,success),/"mfa_required"/);
});
test("database gate covers both privileged roles and preserves the app flag",()=>{
  assert.match(policy,/\["super_admin", "finance_admin"\]/);
  assert.match(policy,/enforce && isPrivilegedRole\(role\)/);
});
