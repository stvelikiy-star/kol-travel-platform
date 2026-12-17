-- Run only on the disposable restored database after the targeted migration.
-- All attempted statements affect zero rows and the transaction is rolled back.
BEGIN;
SET LOCAL ROLE authenticated;
DO $test$
BEGIN
  BEGIN
    INSERT INTO public.refunds(id,payment_id,amount,status)
      SELECT NULL::uuid,NULL::uuid,0::numeric,'test'::text WHERE false;
    RAISE EXCEPTION 'KOL_REFUNDS_INSERT_UNEXPECTEDLY_ALLOWED';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    UPDATE public.refunds SET amount=0 WHERE false;
    RAISE EXCEPTION 'KOL_REFUNDS_UPDATE_UNEXPECTEDLY_ALLOWED';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    DELETE FROM public.refunds WHERE false;
    RAISE EXCEPTION 'KOL_REFUNDS_DELETE_UNEXPECTEDLY_ALLOWED';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END
$test$;
RESET ROLE;
DO $test$
BEGIN
  IF NOT has_table_privilege('service_role','public.refunds','SELECT')
     OR NOT has_table_privilege('service_role','public.refunds','INSERT')
     OR NOT has_table_privilege('service_role','public.refunds','UPDATE')
     OR NOT has_table_privilege('service_role','public.refunds','DELETE') THEN
    RAISE EXCEPTION 'KOL_REFUNDS_SERVICE_ROLE_PRIVILEGE_MISSING';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public'
    AND tablename='refunds' AND policyname='finance admins read refunds' AND cmd='SELECT'
    AND qual LIKE '%kol_active_actor_v1%') THEN
    RAISE EXCEPTION 'KOL_REFUNDS_READ_POLICY_MISSING';
  END IF;
END
$test$;
ROLLBACK;
