#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

DB_URL="${SUPABASE_LOCAL_DB_URL:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}"
MANIFEST="supabase/staging/migration-plan.json"
APP_PORT="${KOL_LOCAL_ADMIN_SUPPORT_PORT:-3107}"
APP_BASE_URL="http://127.0.0.1:${APP_PORT}"
APP_LOG="${RUNNER_TEMP:-/tmp}/kol-admin-support-runtime.log"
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
  *) echo "Refusing Admin Support smoke against non-local database." >&2; exit 1 ;;
esac

touch supabase/seed.sql
bash scripts/start-local-supabase-with-retry.sh
supabase status -o env > /tmp/kol-admin-support-supabase.env
set -a
# shellcheck disable=SC1091
source /tmp/kol-admin-support-supabase.env
set +a

export SUPABASE_URL="${API_URL:-http://127.0.0.1:54321}"
export NEXT_PUBLIC_SUPABASE_URL="$SUPABASE_URL"
export SUPABASE_SERVICE_ROLE_KEY="${SERVICE_ROLE_KEY:?local Supabase service credential missing}"
# Disposable local QA needs a dedicated random HMAC key. Never reuse service-role.
# Intentionally not exported to any cloud, Production database or deployment.
if [[ -z "${KOL_INTAKE_IP_HMAC_KEY:-}" ]]; then
  command -v openssl >/dev/null 2>&1 || { echo "Local QA needs openssl to generate independent HMAC key." >&2; exit 1; }
  export KOL_INTAKE_IP_HMAC_KEY="$(openssl rand -hex 32)"
fi
if [[ "$KOL_INTAKE_IP_HMAC_KEY" == "$SUPABASE_SERVICE_ROLE_KEY" ]]; then
  echo "Local QA refuses to reuse Supabase service-role credential as intake HMAC." >&2
  exit 1
fi
export SUPABASE_ANON_KEY="${ANON_KEY:-${PUBLISHABLE_KEY:-}}"
if [[ -z "$SUPABASE_ANON_KEY" ]]; then
  echo "Local Supabase anon/publishable credential missing." >&2
  exit 1
fi
export NEXT_PUBLIC_SUPABASE_ANON_KEY="$SUPABASE_ANON_KEY"
export DATA_SOURCE_MODE="supabase"
export KOL_DEPLOYMENT_ENV="staging"
# Local-only browser requests come from Next on loopback; this is NOT production ingress trust.
export KOL_INTAKE_TRUSTED_IP_HEADER="x-forwarded-for"
export ALCOHOL_MODULE_ENABLED="false"
export NEXT_TELEMETRY_DISABLED="1"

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

# P0 DRAFT only: apply intake/order link in this disposable local Supabase instance.
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/028_admin_intake_pickup_order_link_DRAFT_NOT_APPLIED.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/028_admin_intake_pickup_order_link_VERIFY.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/029_verified_client_intake_claim_DRAFT_NOT_APPLIED.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/029_verified_client_intake_claim_VERIFY.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/030_approved_delivery_tariff_quote_DRAFT_NOT_APPLIED.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/030_approved_delivery_tariff_quote_VERIFY.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/031_shared_atomic_order_core_DRAFT_NOT_APPLIED.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/031_shared_atomic_order_core_VERIFY.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/032_admin_confirm_intake_order_DRAFT_NOT_APPLIED.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/032_admin_confirm_intake_order_VERIFY.sql >/dev/null
# 033 must be present before the same-ticket anonymous browser intake test.
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/033_public_intake_atomic_rate_limit_DRAFT_NOT_APPLIED.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/033_public_intake_atomic_rate_limit_VERIFY.sql >/dev/null

# Signed intake must be installed in this disposable database too (PR #202).
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/migrations/20261206150500_kol_public_intake_signed_rpc_v1.sql >/dev/null
# Pass the local-only key as a quoted psql variable, never interpolate SQL.
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -v intake_key="$KOL_INTAKE_IP_HMAC_KEY" >/dev/null <<'SQL'
select vault.create_secret(:'intake_key', 'kol_public_intake_hmac_v1', 'Disposable Admin Support runtime only')
where not exists (select 1 from vault.secrets where name = 'kol_public_intake_hmac_v1');
do $null_signature$
begin
  perform public.kol_public_intake_signed('{}', null);
  raise exception 'NULL signature unexpectedly accepted';
exception when sqlstate '22023' then
  null;
end;
$null_signature$;
SQL

psql "$DB_URL" -X -v ON_ERROR_STOP=1 -c "NOTIFY pgrst, 'reload schema'" >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/staging/032_same_order_delivery_isolated_TEST.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/022_admin_support_lifecycle_VERIFY.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/staging/998_api_role_privilege_postflight_VERIFY.sql >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f supabase/schema/006f_authenticated_read_acl_VERIFY.sql >/dev/null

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
  echo "KÖL Admin Support application did not become ready." >&2
  cat "$APP_LOG" >&2 || true
  exit 1
fi

node scripts/qa-local-admin-support-runtime.mjs "$APP_BASE_URL"
echo "KÖL local Admin Support staging smoke: PASS"
