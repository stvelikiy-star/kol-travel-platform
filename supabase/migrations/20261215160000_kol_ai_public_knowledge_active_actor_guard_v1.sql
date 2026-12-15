-- Enforce the active-account gate for authenticated client reads of public KB.
-- Additive follow-up: the earlier same-name migration is already represented
-- in hosted ledgers and remains unchanged.
BEGIN;

DO $migration$
BEGIN
  IF to_regclass('public.kol_ai_materials_v1') IS NULL
      OR to_regclass('public.user_profiles') IS NULL
      OR to_regclass('public.user_roles') IS NULL THEN
    RAISE NOTICE 'KOL_BASELINE_SCHEMA_NOT_INSTALLED__PUBLIC_KB_GUARD_SKIPPED';
    RETURN;
  END IF;
  IF to_regprocedure('public.kol_active_actor_v1()') IS NULL THEN
    RAISE EXCEPTION 'KOL_PUBLIC_KB_ACTIVE_ACTOR_GUARD_REQUIRED';
  END IF;

  EXECUTE $ddl$
    DROP POLICY IF EXISTS kol_ai_materials_published_public_read_client_v1
      ON public.kol_ai_materials_v1
  $ddl$;
  EXECUTE $ddl$
    CREATE POLICY kol_ai_materials_published_public_read_client_v1
      ON public.kol_ai_materials_v1
      FOR SELECT
      TO authenticated
      USING (
        (SELECT public.kol_active_actor_v1())
        AND auth.uid() IS NOT NULL
        AND audience = 'public'
        AND status = 'published'
      )
  $ddl$;
END
$migration$;

COMMIT;
