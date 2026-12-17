import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync(
  "supabase/migrations/20261215160000_kol_ai_public_knowledge_active_actor_guard_v1.sql",
  "utf8"
);

test("skips the KÖL knowledge guard when the core KÖL baseline is absent", () => {
  const skipStart = migration.indexOf("IF to_regclass('public.kol_ai_materials_v1') IS NULL");
  const missingFunctionCheck = migration.indexOf("IF to_regprocedure('public.kol_active_actor_v1()') IS NULL");
  assert.notEqual(skipStart, -1, "knowledge table check must exist");
  assert.notEqual(missingFunctionCheck, -1, "missing function must still fail closed on a full baseline");
  assert.ok(skipStart < missingFunctionCheck, "baseline skip guard must run before function requirement");
  const skipGuard = migration.slice(skipStart, missingFunctionCheck);
  assert.match(skipGuard, /to_regclass\('public\.user_profiles'\)\s+IS NULL/i);
  assert.match(skipGuard, /to_regclass\('public\.user_roles'\)\s+IS NULL/i);
  assert.match(migration, /RAISE EXCEPTION 'KOL_PUBLIC_KB_ACTIVE_ACTOR_GUARD_REQUIRED'/);
});
