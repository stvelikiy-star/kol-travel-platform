-- KÖL hosted RLS patch applies only where the baseline schema is installed.
-- A brand-new local Supabase instance intentionally has no KÖL application schema:
-- skip this patch and show a NOTICE, never create a partial fake schema.
-- Existing stronger policies are accepted only when their exact normalized
-- predicate matches the reviewed active-actor baseline.
DO $kol_issue_patch$
DECLARE
  v_select_count integer;
  v_existing_qual text;
BEGIN
  IF to_regclass('public.delivery_issues') IS NULL THEN
    RAISE NOTICE 'KOL_BASELINE_SCHEMA_NOT_INSTALLED__ISSUE_RLS_SKIPPED';
    RETURN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public'
      AND tablename='delivery_issues' AND policyname='couriers create delivery issues') THEN
    RAISE EXCEPTION 'KOL_DELIVERY_ISSUE_BASELINE_POLICY_MISSING';
  END IF;
  EXECUTE $kol_ddl$
ALTER POLICY "couriers create delivery issues"
  ON public.delivery_issues
  WITH CHECK (
    public.is_admin()
    OR (
      created_by = (SELECT auth.uid())
      AND status = 'open'
      AND category IN ('partner_pickup','client_address','damaged_order','route_safety','payment_admin')
      AND priority IN ('low','medium','high','critical')
      AND description IS NOT NULL
      AND pg_catalog.char_length(pg_catalog.btrim(description)) BETWEEN 12 AND 1000
      AND EXISTS (
        SELECT 1
        FROM public.deliveries d
        WHERE d.id = delivery_issues.delivery_id
          AND public.is_assigned_courier(d.id)
      )
    )
  );
  $kol_ddl$;

  SELECT count(*) INTO v_select_count
  FROM pg_policies
  WHERE schemaname='public' AND tablename='delivery_issues' AND cmd='SELECT';
  IF v_select_count=0 THEN
    EXECUTE $kol_ddl$
CREATE POLICY "courier owner or admin reads delivery issues"
  ON public.delivery_issues
  FOR SELECT
  TO authenticated
  USING (
    (created_by = (SELECT auth.uid()) AND public.has_role('courier'))
    OR public.is_admin()
  );
    $kol_ddl$;
  ELSIF v_select_count=1 AND EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='delivery_issues'
      AND policyname='courier owner or admin reads delivery issues'
      AND permissive='PERMISSIVE'
      AND roles=ARRAY['authenticated']::name[]
      AND cmd='SELECT'
  ) THEN
    SELECT lower(regexp_replace(qual,'[[:space:]]','','g'))
      INTO v_existing_qual
    FROM pg_policies
    WHERE schemaname='public' AND tablename='delivery_issues'
      AND policyname='courier owner or admin reads delivery issues';
    IF v_existing_qual NOT IN (
      '((created_by=(selectauth.uid()asuid))andhas_role(''courier''::text))oris_admin()',
      '((selectkol_active_actor_v1()askol_active_actor_v1)and(((created_by=(selectauth.uid()asuid))andhas_role(''courier''::text))oris_admin()))'
    ) THEN
      RAISE EXCEPTION 'KOL_DELIVERY_ISSUE_READ_POLICY_DEFINITION_MISMATCH';
    END IF;
  ELSE
    RAISE EXCEPTION 'KOL_DELIVERY_ISSUE_READ_POLICY_SET_MISMATCH: %',v_select_count;
  END IF;
END $kol_issue_patch$;
