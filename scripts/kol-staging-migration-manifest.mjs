export const EXPECTED_KOL_STAGING_MIGRATION_IDS = Object.freeze(["005","005a","006","024","006a","006b","006c","006d","006e","006f","010","007","007a","007b","007c","008","008a","008b","009","009a","011","011a","011b","011c","012","012a","012b","012c","013","014","015","016","017","018","019","020","020a","020b","021","022","023","025","026","027"]);

export function matchesPinnedMigrationPlan(migrations) {
  if (!Array.isArray(migrations) || migrations.length !== EXPECTED_KOL_STAGING_MIGRATION_IDS.length) {
    return false;
  }

  const ids = migrations.map((step) => step && typeof step === "object" ? step.id : undefined);
  if (new Set(ids).size !== ids.length) return false;

  return ids.every((id, index) => id === EXPECTED_KOL_STAGING_MIGRATION_IDS[index]);
}

export const EXPECTED_KOL_STAGING_BASELINE_SHAPE = Object.freeze({
  publicTables: 54,
  rlsEnabled: 54,
  publicFunctions: 6,
  publicIndexes: 99
});

export function matchesPinnedStagingBaselineShape(shape) {
  if (!shape || typeof shape !== "object" || Array.isArray(shape)) return false;
  return Object.entries(EXPECTED_KOL_STAGING_BASELINE_SHAPE).every(([key, expected]) =>
    Number.isInteger(shape[key]) && shape[key] === expected
  );
}
