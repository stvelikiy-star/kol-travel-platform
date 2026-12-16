#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

DB_URL="${SUPABASE_LOCAL_DB_URL:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}"
MANIFEST="supabase/staging/migration-plan.json"
APP_PORT="${KOL_LOCAL_ADMIN_GOVERNANCE_PORT:-3106}"
APP_BASE_URL="http://127.0.0.1:${APP_PORT}"
APP_LOG="${RUNNER_TEMP:-/tmp}/kol-admin-catalog-governance-runtime.log"
APP_PID=""

cleanup() {
  if [[ -n "$APP_PID" ]]; then
    kill "$APP_PID" >/dev/null 2>&1 || true
    wait "$APP_PID" >/dev/null 2>&1 || true
  fi
  supabase stop --no-backup >/dev/null 2>&1 || true
}
trap cleanup EXIT

case "$DB_URL" in
  *"@127.0.0.1:"*|*"@localhost:"*) ;;
  *) echo "Refusing Admin catalog governance smoke against non-local database." >&2; exit 1 ;;
esac

touch supabase/seed.sql
bash scripts/start-local-supabase-with-retry.sh
supabase status -o env > /tmp/kol-admin-governance-supabase.env
set -a
# shellcheck disable=SC1091
source /tmp/kol-admin-governance-supabase.env
set +a

export SUPABASE_URL="${API_URL:-http://127.0.0.1:54321}"
export NEXT_PUBLIC_SUPABASE_URL="$SUPABASE_URL"
export SUPABASE_SERVICE_ROLE_KEY="${SERVICE_ROLE_KEY:?local Supabase service credential missing}"
export SUPABASE_ANON_KEY="${ANON_KEY:-${PUBLISHABLE_KEY:-}}"
if [[ -z "$SUPABASE_ANON_KEY" ]]; then
  echo "Local Supabase anon/publishable credential missing." >&2
  exit 1
fi
export NEXT_PUBLIC_SUPABASE_ANON_KEY="$SUPABASE_ANON_KEY"
export DATA_SOURCE_MODE="supabase"
export KOL_ASSISTANT_PREVIEW_ENABLED="true"
export KOL_DEPLOYMENT_ENV="staging"
export ALCOHOL_MODULE_ENABLED="false"
export NEXT_TELEMETRY_DISABLED="1"
export SUPABASE_LOCAL_DB_URL="$DB_URL"

psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/001_initial_schema.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/002_rls_policies_draft.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/003_seed_demo_data_draft_FIXED.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/staging/000_preflight_read_only.sql >/dev/null

mapfile -t migration_rows < <(
  node --input-type=module - "$MANIFEST" <<'NODE'
import fs from 'node:fs';
const manifest = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const migration of manifest.migrations) {
  process.stdout.write(`${migration.id}\t${migration.apply}\n`);
}
NODE
)

for row in "${migration_rows[@]}"; do
  IFS=$'\t' read -r id apply_file <<< "$row"
  if [[ "$id" == "009" ]]; then
    npm run provision:catalog-media-bucket >/dev/null
    npm run check:catalog-media-bucket >/dev/null
  fi
  psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f "$apply_file" >/dev/null
done

psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/020_admin_catalog_governance_VERIFY.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/020a_catalog_category_active_guard_VERIFY.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/020b_category_scope_reference_guard_VERIFY.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/staging/998_api_role_privilege_postflight_VERIFY.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/006f_authenticated_read_acl_VERIFY.sql >/dev/null

bash scripts/qa-local-admin-catalog-taxonomy-hardening.sh

# Finance dashboard acceptance shares this disposable local browser and database.
case "$DB_URL" in
  postgresql://*@127.0.0.1:54322/postgres|postgresql://*@localhost:54322/postgres) ;;
  *) echo "Refusing finance fixture against non-disposable database." >&2; exit 1 ;;
esac
for finance_file in \
  kol-finance-contract-settlement-preview-v1-20261121.sql \
  kol-double-entry-recognition-ledger-20261121.sql \
  kol-finance-request-approval-workflow-20261121.sql \
  kol-owner-cost-accrual-reversal-v1-20261121.sql \
  20261126052320_kol_finance_settlement_evidence_v1.sql \
  20261126052340_kol_settlement_immutable_journal_lock_fix.sql \
  20261126052808_kol_finance_documented_refund_adjustments_v1.sql \
  kol-operations-analytics-v1-20261121.sql; do
  psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f "ops/release-sql/$finance_file" >/dev/null
done
# Same disposable grants used by the existing local finance transaction smoke.
psql "$DB_URL" -X -v ON_ERROR_STOP=1 <<'KOL_OWNER_FINANCE_LOCAL'
GRANT SELECT ON public.user_roles,public.user_profiles,public.partner_profiles,
 public.rooms,public.stays,public.tours,public.partners,public.payments,public.orders,
 public.bookings,public.refunds,public.audit_logs,public.deliveries,public.support_tickets TO service_role;
GRANT INSERT ON public.audit_logs TO service_role;
GRANT SELECT ON private.payment_provider_events TO service_role;
NOTIFY pgrst, 'reload schema';
KOL_OWNER_FINANCE_LOCAL

# Use the existing release SQL in the same disposable local browser fixture.
for content_file in \
  kol-content-admin-core-20261121.sql \
  kol-content-publish-rpc-20261121.sql \
  kol-site-visuals-storage-20261123.sql; do
  psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f "ops/release-sql/$content_file" >/dev/null
done
# Reproduce the deployed 046D public content read policies, not the older
# 046A policies that call an authenticated-only helper for anonymous reads.
# The remainder of 046D depends on later review schema outside this fixture.
sed '/^DROP POLICY IF EXISTS "public reads published reviews"/,$d' \
  ops/release-sql/kol-public-api-privacy-20261121.sql | \
  psql "$DB_URL" -X -v ON_ERROR_STOP=1 >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -c "NOTIFY pgrst, 'reload schema';" >/dev/null

bash scripts/prepare-local-privileged-actor-fixture.sh "$DB_URL"
npm run build >/dev/null
npm run start -- -H 127.0.0.1 -p "$APP_PORT" >"$APP_LOG" 2>&1 &
APP_PID=$!

ready=0
for _ in $(seq 1 60); do
  if curl -fsS "${APP_BASE_URL}/api/health" >/dev/null 2>&1; then ready=1; break; fi
  sleep 0.5
done
if [[ "$ready" -ne 1 ]]; then
  echo "KÖL Admin catalog governance application did not become ready." >&2
  cat "$APP_LOG" >&2 || true
  exit 1
fi

if ! node scripts/qa-local-admin-catalog-governance-runtime.mjs "$APP_BASE_URL"; then
  echo "KÖL public ad server diagnostics:" >&2
  grep -F "KOL ad public read" "$APP_LOG" | tail -n 60 >&2 || true
  exit 1
fi
echo "KÖL local Admin catalog governance staging smoke: PASS"
