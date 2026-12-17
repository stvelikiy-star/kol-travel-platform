import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const sql=readFileSync("supabase/migrations/20261216123500_kol_public_policy_active_actor_guard_v1.sql","utf8");
const qa=readFileSync("scripts/qa-kol-public-policy-active-actor.sql","utf8");
test("legacy policies receive restrictive actor checks",()=>{
  for(const t of ["ai_dispatcher_events","ai_recommendations","alcohol_module_settings","audit_logs","delivery_issues","payouts"]) assert.ok(sql.includes("'"+t+"'"));
  assert.match(sql,/AS RESTRICTIVE FOR ALL TO authenticated/);
  assert.match(sql,/WITH CHECK \(\(SELECT public\.kol_active_actor_v1\(\)\)\)/);
});
test("room public reads are preserved",()=>{
  for(const cmd of ["INSERT","UPDATE","DELETE"]) assert.ok(sql.includes("FOR "+cmd+" TO authenticated"));
  assert.doesNotMatch(sql,/ON public\.rooms AS RESTRICTIVE FOR (ALL|SELECT)/);
});
test("regression checks blocked profile with active role and rolls back",()=>{
  assert.match(qa,/super_admin',NULL,true/);
  assert.match(qa,/KOL_QA_BLOCKED_EVENT_UNEXPECTED_VISIBILITY/);
  assert.match(qa,/ROLLBACK;/);
});
