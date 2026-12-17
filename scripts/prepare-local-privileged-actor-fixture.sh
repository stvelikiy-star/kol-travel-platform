#!/usr/bin/env bash
# Prepare the real staged MFA guard for local browser smoke databases only.
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DB_URL="${1:-}"
case "$DB_URL" in
  postgresql://*@127.0.0.1:54322/postgres|postgresql://*@localhost:54322/postgres) ;;
  *) echo "Refusing non-local privileged actor fixture" >&2; exit 1 ;;
esac
psql "$DB_URL" -X -v ON_ERROR_STOP=1 <<'SQL'
CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA private TO authenticated;
DO $fixture$
BEGIN
  IF to_regclass('public.user_profiles') IS NULL OR to_regclass('public.user_roles') IS NULL THEN
    RAISE EXCEPTION 'KOL_LOCAL_ACTOR_PREREQUISITES_MISSING';
  END IF;
  IF to_regprocedure('public.kol_active_actor_v1()') IS NULL THEN
    EXECUTE $ddl$
      CREATE FUNCTION public.kol_active_actor_v1()
      RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path TO ''
      AS $body$
        SELECT EXISTS (
          SELECT 1 FROM public.user_profiles p
          JOIN public.user_roles r ON r.user_id=p.user_id
          WHERE p.user_id=(SELECT auth.uid()) AND p.status='active' AND r.is_active
        );
      $body$
    $ddl$;
    REVOKE ALL ON FUNCTION public.kol_active_actor_v1() FROM PUBLIC, anon;
    GRANT EXECUTE ON FUNCTION public.kol_active_actor_v1() TO authenticated;
  END IF;
END
$fixture$;
SQL
psql "$DB_URL" -X -v ON_ERROR_STOP=1 \
  -f "$ROOT/supabase/migrations/20261125101500_kol_privileged_mfa_postgrest_gate_v1.sql" >/dev/null
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -c "NOTIFY pgrst, 'reload schema'" >/dev/null
