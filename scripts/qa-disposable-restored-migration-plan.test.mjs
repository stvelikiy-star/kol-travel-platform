import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EXPECTED_KOL_STAGING_MIGRATION_IDS,
  matchesPinnedMigrationPlan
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
