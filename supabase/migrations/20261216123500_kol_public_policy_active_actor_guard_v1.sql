-- Guard legacy PUBLIC policies without changing public catalog reads.
BEGIN;
DO $guard$
DECLARE
  t text;
BEGIN
  IF to_regclass('public.orders') IS NULL AND to_regclass('public.user_profiles') IS NULL THEN
    RAISE NOTICE 'KOL_BASELINE_NOT_INSTALLED__PUBLIC_POLICY_GUARD_SKIPPED';
    RETURN;
  END IF;
  IF to_regprocedure('public.kol_active_actor_v1()') IS NULL THEN
    RAISE EXCEPTION 'KOL_PUBLIC_POLICY_ACTIVE_ACTOR_MISSING';
  END IF;
  FOREACH t IN ARRAY ARRAY['ai_dispatcher_events','ai_recommendations',
    'alcohol_module_settings','audit_logs','delivery_issues','payouts'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='public' AND c.relname=t AND c.relrowsecurity) THEN
      RAISE EXCEPTION 'KOL_PUBLIC_POLICY_RLS_REQUIRED: %',t;
    END IF;
    EXECUTE format('CREATE POLICY kol_active_actor_restrict_v1 ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING ((SELECT public.kol_active_actor_v1())) WITH CHECK ((SELECT public.kol_active_actor_v1()))',t);
  END LOOP;
  -- Rooms may be publicly readable. Restrict writes only.
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relname='rooms' AND c.relrowsecurity) THEN
    RAISE EXCEPTION 'KOL_PUBLIC_POLICY_RLS_REQUIRED: rooms';
  END IF;
  EXECUTE 'CREATE POLICY kol_active_actor_insert_v1 ON public.rooms AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((SELECT public.kol_active_actor_v1()))';
  EXECUTE 'CREATE POLICY kol_active_actor_update_v1 ON public.rooms AS RESTRICTIVE FOR UPDATE TO authenticated USING ((SELECT public.kol_active_actor_v1())) WITH CHECK ((SELECT public.kol_active_actor_v1()))';
  EXECUTE 'CREATE POLICY kol_active_actor_delete_v1 ON public.rooms AS RESTRICTIVE FOR DELETE TO authenticated USING ((SELECT public.kol_active_actor_v1()))';
END
$guard$;
COMMIT;
