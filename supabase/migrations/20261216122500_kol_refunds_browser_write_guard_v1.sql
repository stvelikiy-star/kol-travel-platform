-- KÖL QA candidate. Remove direct browser writes to the legacy refunds table.
-- Finance request/decision RPCs use separate append-only records.
BEGIN;
DO $guard$
DECLARE
  old_policy record;
BEGIN
  IF to_regclass('public.refunds') IS NULL THEN
    IF to_regclass('public.orders') IS NULL AND to_regclass('public.user_profiles') IS NULL THEN
      RAISE NOTICE 'KOL_BASELINE_NOT_INSTALLED__REFUNDS_GUARD_SKIPPED';
      RETURN;
    END IF;
    RAISE EXCEPTION 'KOL_REFUNDS_BASELINE_PARTIAL';
  END IF;
  IF to_regprocedure('public.is_finance_admin()') IS NULL
     OR to_regprocedure('public.kol_active_actor_v1()') IS NULL THEN
    RAISE EXCEPTION 'KOL_REFUNDS_GUARD_DEPENDENCY_MISSING';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_class
    WHERE oid='public.refunds'::regclass AND relrowsecurity) THEN
    RAISE EXCEPTION 'KOL_REFUNDS_RLS_REQUIRED';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public'
    AND tablename='refunds' AND policyname <> 'finance admins manage refunds') THEN
    RAISE EXCEPTION 'KOL_REFUNDS_ADDITIONAL_POLICY_REVIEW_REQUIRED';
  END IF;
  SELECT * INTO old_policy FROM pg_policies
    WHERE schemaname='public' AND tablename='refunds'
      AND policyname='finance admins manage refunds';
  IF NOT FOUND OR old_policy.cmd <> 'ALL' THEN
    RAISE EXCEPTION 'KOL_REFUNDS_POLICY_UNEXPECTED';
  END IF;

  REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
    ON TABLE public.refunds FROM PUBLIC, anon, authenticated;
  DROP POLICY "finance admins manage refunds" ON public.refunds;
  CREATE POLICY "finance admins read refunds"
    ON public.refunds FOR SELECT TO authenticated
    USING ((SELECT public.kol_active_actor_v1()) AND public.is_finance_admin());

  -- Fail closed on inherited or column-level grants.
  IF has_any_column_privilege('authenticated','public.refunds','INSERT')
     OR has_any_column_privilege('authenticated','public.refunds','UPDATE')
     OR has_any_column_privilege('authenticated','public.refunds','REFERENCES')
     OR has_table_privilege('authenticated','public.refunds','DELETE')
     OR has_table_privilege('authenticated','public.refunds','TRUNCATE')
     OR has_table_privilege('authenticated','public.refunds','TRIGGER')
     OR has_any_column_privilege('anon','public.refunds','INSERT')
     OR has_any_column_privilege('anon','public.refunds','UPDATE')
     OR has_any_column_privilege('anon','public.refunds','REFERENCES')
     OR has_table_privilege('anon','public.refunds','DELETE')
     OR has_table_privilege('anon','public.refunds','TRUNCATE')
     OR has_table_privilege('anon','public.refunds','TRIGGER') THEN
    RAISE EXCEPTION 'KOL_REFUNDS_BROWSER_WRITE_PRIVILEGE_REMAINS';
  END IF;
  IF NOT has_table_privilege('service_role','public.refunds','SELECT')
     OR NOT has_table_privilege('service_role','public.refunds','INSERT')
     OR NOT has_table_privilege('service_role','public.refunds','UPDATE')
     OR NOT has_table_privilege('service_role','public.refunds','DELETE') THEN
    RAISE EXCEPTION 'KOL_REFUNDS_SERVICE_ROLE_PRIVILEGE_MISSING';
  END IF;
END
$guard$;
COMMIT;
