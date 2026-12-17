import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const sql = readFileSync("supabase/migrations/20261216122500_kol_refunds_browser_write_guard_v1.sql", "utf8");
const regression = readFileSync("scripts/qa-kol-refunds-browser-write-guard.sql", "utf8");
test("refund guard removes browser writes and preserves controlled reads", () => {
  assert.match(sql, /REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER\s+ON TABLE public\.refunds FROM PUBLIC, anon, authenticated/);
  assert.match(sql, /DROP POLICY "finance admins manage refunds"/);
  assert.match(sql, /FOR SELECT TO authenticated\s+USING \(\(SELECT public\.kol_active_actor_v1\(\)\) AND public\.is_finance_admin\(\)\)/);
});
test("guard rejects unexpected baseline and residual grants", () => {
  assert.match(sql, /KOL_REFUNDS_POLICY_UNEXPECTED/);
  assert.match(sql, /has_any_column_privilege\('authenticated'/);
  assert.match(sql, /KOL_REFUNDS_BROWSER_WRITE_PRIVILEGE_REMAINS/);
  assert.match(sql, /has_table_privilege\('service_role'/);
});
test("disposable regression attempts all three writes and rolls back", () => {
  assert.match(regression, /SET LOCAL ROLE authenticated/);
  for (const verb of ["INSERT", "UPDATE", "DELETE"]) {
    assert.match(regression, new RegExp("KOL_REFUNDS_" + verb + "_UNEXPECTEDLY_ALLOWED"));
  }
  assert.match(regression, /ROLLBACK;/);
});
