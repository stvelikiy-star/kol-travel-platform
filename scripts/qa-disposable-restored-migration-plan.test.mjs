import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  EXPECTED_KOL_STAGING_MIGRATION_IDS,
  matchesPinnedMigrationPlan,
  matchesPinnedStagingBaselineShape
} from "./kol-staging-migration-manifest.mjs";

const pinnedPlan = () => EXPECTED_KOL_STAGING_MIGRATION_IDS.map((id) => ({ id }));

test("accepts the exact pinned migration sequence", () => {
  assert.equal(matchesPinnedMigrationPlan(pinnedPlan()), true);
});

test("rejects a missing migration", () => {
  const migrations = pinnedPlan();
  migrations.splice(10, 1);
  assert.equal(matchesPinnedMigrationPlan(migrations), false);
});

test("rejects a duplicate migration ID", () => {
  const migrations = pinnedPlan();
  migrations[10] = { id: migrations[9].id };
  assert.equal(matchesPinnedMigrationPlan(migrations), false);
});

test("rejects migrations in a different order", () => {
  const migrations = pinnedPlan();
  [migrations[10], migrations[11]] = [migrations[11], migrations[10]];
  assert.equal(matchesPinnedMigrationPlan(migrations), false);
});

test("rejects malformed manifest entries and non-array input", () => {
  const migrations = pinnedPlan();
  migrations[4] = null;
  assert.equal(matchesPinnedMigrationPlan(migrations), false);
  assert.equal(matchesPinnedMigrationPlan(null), false);
});

test("accepts the pinned restored staging shape", () => {
  assert.equal(matchesPinnedStagingBaselineShape({
    publicTables: 54,
    rlsEnabled: 54,
    publicFunctions: 6,
    publicIndexes: 99
  }), true);
});

test("rejects the observed restored artifact shape before staged SQL", () => {
  assert.equal(matchesPinnedStagingBaselineShape({
    publicTables: 74,
    rlsEnabled: 74,
    publicFunctions: 64,
    publicIndexes: 245
  }), false);
});

test("rejects drift in every pinned schema dimension", () => {
  const expected = { publicTables: 54, rlsEnabled: 54, publicFunctions: 6, publicIndexes: 99 };
  for (const key of Object.keys(expected)) {
    assert.equal(matchesPinnedStagingBaselineShape({ ...expected, [key]: expected[key] + 1 }), false, key);
  }
});

test("migration runner checks the pinned restored-schema shape before any staged APPLY", () => {
  const runner = readFileSync("scripts/qa-disposable-restored-migration-plan.mjs", "utf8");
  const guard = runner.indexOf("matchesPinnedStagingBaselineShape(observedShape)");
  const applyLoop = runner.indexOf("for (const step of manifest.migrations)");
  assert.notEqual(guard, -1, "schema shape must be checked");
  assert.ok(guard < applyLoop, "schema shape guard must precede every staged APPLY");
  assert.match(runner, /no staged SQL executed/);
});
