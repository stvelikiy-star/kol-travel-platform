#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

APP_PORT="${KOL_LOCAL_PUBLIC_RUNTIME_PORT:-3101}"
APP_BASE_URL="http://127.0.0.1:${APP_PORT}"
APP_LOG="${RUNNER_TEMP:-/tmp}/kol-public-runtime-smoke.log"
PUBLIC_KEY="${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:-${NEXT_PUBLIC_SUPABASE_ANON_KEY:-${SUPABASE_ANON_KEY:-}}}"
LOCAL_DB_URL="${SUPABASE_LOCAL_DB_URL:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}"

: "${NEXT_PUBLIC_SUPABASE_URL:?NEXT_PUBLIC_SUPABASE_URL is required for local public runtime smoke}"
if [[ -z "$PUBLIC_KEY" ]]; then echo "Local public Supabase key is required for runtime smoke." >&2; exit 1; fi
case "$NEXT_PUBLIC_SUPABASE_URL" in http://127.0.0.1:*|http://localhost:*) ;; *) echo "Refusing runtime fixtures against a non-local Supabase URL." >&2; exit 1;; esac
case "$LOCAL_DB_URL" in *"@127.0.0.1:"*|*"@localhost:"*) ;; *) echo "Refusing runtime fixtures against a non-local database URL." >&2; exit 1;; esac

export DATA_SOURCE_MODE="supabase"
export KOL_DEPLOYMENT_ENV="staging"
export ALCOHOL_MODULE_ENABLED="false"
export NEXT_TELEMETRY_DISABLED="1"
export NEXT_PUBLIC_SUPABASE_ANON_KEY="$PUBLIC_KEY"
# Isolated loopback-only QA: Next receives x-forwarded-for from its own local listener.
# Never enable this trust setting on an untrusted production ingress.
export KOL_INTAKE_TRUSTED_IP_HEADER="x-forwarded-for"
# The disposable runtime uses the same HMAC value in the app and Vault.
# This fixed value is local-only and is never used for Preview or Production.
export KOL_INTAKE_IP_HMAC_KEY="kol-public-intake-local-only-2026-5f9e2d781c43"
psql "$LOCAL_DB_URL" -X -v ON_ERROR_STOP=1 -c "select vault.create_secret('$KOL_INTAKE_IP_HMAC_KEY', 'kol_public_intake_hmac_v1', 'Disposable local intake runtime only') where not exists (select 1 from vault.secrets where name = 'kol_public_intake_hmac_v1');"

APP_PID=""
AUTH_APP_PID=""
cleanup_app() {
  if [[ -n "$AUTH_APP_PID" ]]; then kill "$AUTH_APP_PID" >/dev/null 2>&1 || true; wait "$AUTH_APP_PID" >/dev/null 2>&1 || true; fi
  if [[ -n "$APP_PID" ]]; then kill "$APP_PID" >/dev/null 2>&1 || true; wait "$APP_PID" >/dev/null 2>&1 || true; fi
}
trap cleanup_app EXIT

assert_rest_row() {
  local table="$1" title="$2" status_filter="$3" body
  body="$(curl -fsS --get -H "apikey: ${PUBLIC_KEY}" -H "accept: application/json" --data-urlencode "select=title" --data-urlencode "status=${status_filter}" "${NEXT_PUBLIC_SUPABASE_URL%/}/rest/v1/${table}")"
  if [[ "$body" != *"\"title\":\"${title}\""* ]]; then echo "Anon REST smoke failed for ${table}; expected '${title}'." >&2; echo "$body" >&2; exit 1; fi
  echo "Anon REST ${table}: PASS"
}
assert_rpc_contains() {
  local function_name="$1" request_body="$2"; shift 2; local body expected
  body="$(curl -fsS -X POST -H "apikey: ${PUBLIC_KEY}" -H "accept: application/json" -H "content-type: application/json" --data "$request_body" "${NEXT_PUBLIC_SUPABASE_URL%/}/rest/v1/rpc/${function_name}")"
  for expected in "$@"; do if [[ "$body" != *"$expected"* ]]; then echo "Anon RPC smoke failed for ${function_name}; expected '${expected}'." >&2; echo "$body" >&2; exit 1; fi; done
  echo "Anon RPC ${function_name}: PASS"
}
assert_page_contains() {
  local route="$1"; shift; local slug="${route#/}" output expected; slug="${slug//\//-}"; output="${RUNNER_TEMP:-/tmp}/kol-public-runtime-${slug}.html"
  curl -fsSL "${APP_BASE_URL}${route}" -o "$output"
  for expected in "$@"; do if ! grep -Fq -- "$expected" "$output"; then echo "Supabase-mode page smoke failed for ${route}; expected '${expected}'." >&2; cat "$APP_LOG" >&2 || true; exit 1; fi; done
  echo "Supabase-mode page ${route}: PASS"
}
assert_page_not_contains() {
  local route="$1"; shift; local slug="${route#/}" output forbidden; slug="${slug//\//-}"; output="${RUNNER_TEMP:-/tmp}/kol-public-runtime-${slug}.html"
  curl -fsSL "${APP_BASE_URL}${route}" -o "$output"
  for forbidden in "$@"; do if grep -Fq -- "$forbidden" "$output"; then echo "Supabase-mode page smoke failed for ${route}; forbidden seed '${forbidden}' is visible." >&2; cat "$APP_LOG" >&2 || true; exit 1; fi; done
  echo "Supabase-mode page ${route} seed-hiding: PASS"
}

echo "::group::Historical legacy booking RPC fixture (QA only)"
psql "$LOCAL_DB_URL" -X -v ON_ERROR_STOP=1 -f "supabase/schema/023_client_stay_booking_atomic_APPLIED_STAGING.sql"
psql "$LOCAL_DB_URL" -X -v ON_ERROR_STOP=1 -c "NOTIFY pgrst, 'reload schema';"
echo "::endgroup::"

echo "::group::Disposable legacy booking audit-key uniqueness (QA only)"
psql "$LOCAL_DB_URL" -X -v ON_ERROR_STOP=1 -f "supabase/staging/023b_legacy_booking_request_unique_ISOLATED_TEST.sql"
echo "::endgroup::"

echo "::group::Local public booking inventory fixtures"
psql "$LOCAL_DB_URL" -X -v ON_ERROR_STOP=1 <<'SQL'
insert into public.room_availability (room_id,date,status,available_count,price_override) values ('42000000-0000-0000-0000-000000000001',current_date + 7,'available',2,5700)
on conflict (room_id,date) do update set status=excluded.status,available_count=excluded.available_count,price_override=excluded.price_override,updated_at=now();
insert into public.tour_schedules (id,tour_id,date,time,capacity,booked_count,status) values ('45000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001',current_date + 8,'11:00',12,3,'available')
on conflict (id) do update set date=excluded.date,time=excluded.time,capacity=excluded.capacity,booked_count=excluded.booked_count,status=excluded.status,updated_at=now();
SQL
echo "::endgroup::"

assert_rest_row "stays" "Demo guest house" "eq.active"
assert_rest_row "tours" "Demo boat trip" "eq.active"
assert_rest_row "menu_items" "Demo beshbarmak" "eq.active"
assert_rest_row "products" "Demo charcoal" "eq.active"
WINDOW_FROM="$(date -u +%F)"; WINDOW_TO="$(date -u -d '+30 days' +%F)"
assert_rpc_contains "get_public_stay_inventory" "{\"p_stay_id\":\"41000000-0000-0000-0000-000000000001\",\"p_from\":\"${WINDOW_FROM}\",\"p_to\":\"${WINDOW_TO}\"}" '"room_title":"Demo family room"' '"available_count":2' '"price_override":5700'
assert_rpc_contains "get_public_tour_schedules" "{\"p_tour_id\":\"40000000-0000-0000-0000-000000000001\",\"p_from\":\"${WINDOW_FROM}\",\"p_to\":\"${WINDOW_TO}\"}" '"schedule_id":"45000000-0000-0000-0000-000000000001"' '"capacity":12' '"booked_count":3' '"remaining_count":9'

bash scripts/prepare-local-privileged-actor-fixture.sh "$LOCAL_DB_URL"
npm run build
npm run start -- -H 127.0.0.1 -p "$APP_PORT" >"$APP_LOG" 2>&1 & APP_PID=$!
ready=0
for _ in $(seq 1 60); do if curl -fsS "${APP_BASE_URL}/api/health" >/dev/null 2>&1; then ready=1; break; fi; sleep 0.5; done
if [[ "$ready" -ne 1 ]]; then echo "KÖL Supabase-mode application did not become ready." >&2; cat "$APP_LOG" >&2 || true; exit 1; fi

echo "::group::Anonymous public intake persistence and privacy"
node scripts/qa-local-public-intake-runtime.mjs "$APP_BASE_URL"
echo "::endgroup::"

if [[ "${KOL_PUBLIC_INTAKE_LAUNCH_MODE:-false}" == "true" ]]; then
  assert_page_contains "/stays" "Жильё не найдено"
  assert_page_contains "/tours" "Туры не найдены"
  assert_page_contains "/food" "Предложения не найдены"
  assert_page_contains "/shop" "Предложения не найдены"
  assert_page_not_contains "/stays" "Demo guest house"
  assert_page_not_contains "/tours" "Demo boat trip"
  assert_page_not_contains "/food" "Demo beshbarmak"
  assert_page_not_contains "/shop" "Demo charcoal"
  echo "Public-intake launch mode: demo seed is hidden from live Supabase pages: PASS"
  if [[ "${KOL_AUTH_RUNTIME_ONLY:-false}" == "true" ]]; then
    echo "::group::Authenticated Supabase Auth/session runtime smoke"
    node scripts/qa-local-supabase-auth-runtime.mjs "$APP_BASE_URL"
    echo "::endgroup::"
    echo "::group::Local magic-link registration and repeat login"
    AUTH_APP_LOG="${RUNNER_TEMP:-/tmp}/kol-magic-link-app.log"
    NEXT_PUBLIC_SITE_URL="http://localhost:3000" npm run dev -- -H 127.0.0.1 -p 3000 >"$AUTH_APP_LOG" 2>&1 & AUTH_APP_PID=$!
    auth_ready=0
    for _ in $(seq 1 120); do
      if curl -fsS http://127.0.0.1:3000/api/health >/dev/null 2>&1; then auth_ready=1; break; fi
      sleep 1
    done
    if [[ "$auth_ready" -ne 1 ]]; then echo "Local magic-link app did not become ready." >&2; cat "$AUTH_APP_LOG" >&2; exit 1; fi
    node scripts/qa-local-magic-link-runtime.mjs
    echo "::endgroup::"
  fi
else
  assert_page_contains "/stays" "Demo guest house"
  assert_page_contains "/tours" "Demo boat trip"
  assert_page_contains "/food" "Demo beshbarmak"
  assert_page_contains "/shop" "Demo charcoal"
  assert_page_contains "/stays/demo-guest-house" "Demo guest house" "Demo family room" "Доступность и итоговую стоимость проверяет база данных в момент бронирования."
  assert_page_contains "/tours/demo-boat-trip" "Demo boat trip" "Свободные места и итоговую стоимость подтверждает база данных в момент бронирования."

  echo "::group::Authenticated Supabase Auth/session runtime smoke"
  node scripts/qa-local-supabase-auth-runtime.mjs "$APP_BASE_URL"
  echo "::endgroup::"

  echo "::group::Partner booking operational browser runtime"
  node scripts/qa-local-partner-booking-runtime.mjs "$APP_BASE_URL"
  echo "::endgroup::"

  echo "::group::Admin to Courier operational browser runtime"
  node scripts/qa-local-delivery-runtime.mjs "$APP_BASE_URL"
  echo "::endgroup::"
fi

echo "KÖL local Supabase public runtime smoke: PASS"
