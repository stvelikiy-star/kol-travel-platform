-- Disposable restored-Supabase regression test. All fixtures are synthetic
-- and rolled back. Run once before and once after the additive policy migration.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout='3s';
SET LOCAL statement_timeout='20s';

DO $fixtures$
DECLARE
  v_active uuid := gen_random_uuid();
  v_blocked uuid := gen_random_uuid();
  v_active_email text := 'kol-qa-' || gen_random_uuid()::text || '@invalid.example';
  v_blocked_email text := 'kol-qa-' || gen_random_uuid()::text || '@invalid.example';
  v_material_key text := 'qa.public.' || replace(gen_random_uuid()::text,'-','');
BEGIN
  INSERT INTO auth.users(
    id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
    raw_app_meta_data,raw_user_meta_data,created_at,updated_at
  )
  VALUES
    (v_active,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',
      v_active_email,'',now(),'{}'::jsonb,'{}'::jsonb,now(),now()),
    (v_blocked,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',
      v_blocked_email,'',now(),'{}'::jsonb,'{}'::jsonb,now(),now());

  INSERT INTO public.user_profiles(user_id,email,full_name,status)
  VALUES
    (v_active,v_active_email,'KOL synthetic active QA actor','active'),
    (v_blocked,v_blocked_email,'KOL synthetic blocked QA actor','blocked');

  INSERT INTO public.user_roles(user_id,role,scope_id,is_active)
  VALUES
    (v_active,'client',NULL,true),
    (v_blocked,'client',NULL,false);

  INSERT INTO public.kol_ai_materials_v1
    (material_key,locale,kind,audience,title,body,status)
  VALUES
    (v_material_key,'en','faq','public','Synthetic QA knowledge','Disposable row for RLS verification.','published');

  PERFORM set_config('kol.qa.public_kb.active',v_active::text,true);
  PERFORM set_config('kol.qa.public_kb.blocked',v_blocked::text,true);
  PERFORM set_config('kol.qa.public_kb.material_key',v_material_key,true);
END
$fixtures$;

SELECT set_config('request.jwt.claims',jsonb_build_object(
  'sub',current_setting('kol.qa.public_kb.active'),'role','authenticated')::text,true);
SET LOCAL ROLE authenticated;
DO $active_actor$
DECLARE visible_rows integer;
BEGIN
  IF NOT public.kol_active_actor_v1() THEN
    RAISE EXCEPTION 'KOL_QA_ACTIVE_PUBLIC_KB_FIXTURE_NOT_ACTIVE';
  END IF;
  SELECT count(*) INTO visible_rows
  FROM public.kol_ai_materials_v1
  WHERE material_key=current_setting('kol.qa.public_kb.material_key');
  IF visible_rows<>1 THEN
    RAISE EXCEPTION 'KOL_QA_ACTIVE_PUBLIC_KB_NOT_VISIBLE: %',visible_rows;
  END IF;
  RAISE NOTICE 'KOL_QA_ACTIVE_PUBLIC_KB_VISIBLE_PASS';
END
$active_actor$;

SELECT set_config('request.jwt.claims',jsonb_build_object(
  'sub',current_setting('kol.qa.public_kb.blocked'),'role','authenticated')::text,true);
DO $blocked_actor$
DECLARE visible_rows integer;
BEGIN
  IF public.kol_active_actor_v1() THEN
    RAISE EXCEPTION 'KOL_QA_BLOCKED_PUBLIC_KB_FIXTURE_ACTIVE';
  END IF;
  SELECT count(*) INTO visible_rows
  FROM public.kol_ai_materials_v1
  WHERE material_key=current_setting('kol.qa.public_kb.material_key');
  IF visible_rows<>0 THEN
    RAISE EXCEPTION 'KOL_QA_BLOCKED_KB_PUBLIC_READ_EXPOSED: %',visible_rows;
  END IF;
  RAISE NOTICE 'KOL_QA_BLOCKED_PUBLIC_KB_DENIED_PASS';
END
$blocked_actor$;

RESET ROLE;
ROLLBACK;
SELECT 'KOL_QA_PUBLIC_KB_ACTIVE_ACTOR_ROLLBACK_PASS' AS result;
