-- Synthetic fixtures on disposable Supabase only. Always rolled back.
-- psql -v expect_guard=false (before) or true (after).
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL lock_timeout='3s';
SET LOCAL statement_timeout='20s';
SELECT set_config('kol.qa.expect_guard', :'expect_guard', true);
DO $fixtures$
DECLARE
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  e uuid := gen_random_uuid();
  ae text := 'kol-qa-'||a::text||'@invalid.example';
  be text := 'kol-qa-'||b::text||'@invalid.example';
BEGIN
  INSERT INTO auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
    raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
  VALUES (a,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',ae,'',now(),'{}','{}',now(),now()),
    (b,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',be,'',now(),'{}','{}',now(),now());
  INSERT INTO public.user_profiles(user_id,email,full_name,status)
  VALUES(a,ae,'Synthetic active QA','active'),(b,be,'Synthetic blocked QA','blocked');
  -- Keep the role active to test the profile gate independently.
  INSERT INTO public.user_roles(user_id,role,scope_id,is_active)
  VALUES(a,'super_admin',NULL,true),(b,'super_admin',NULL,true);
  INSERT INTO public.ai_dispatcher_events(id,source_type,source_id,event_type)
  VALUES(e,'qa',gen_random_uuid(),'qa');
  PERFORM set_config('kol.qa.active',a::text,true);
  PERFORM set_config('kol.qa.blocked',b::text,true);
  PERFORM set_config('kol.qa.event',e::text,true);
END
$fixtures$;
SELECT set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('kol.qa.active'),'role','authenticated','aal','aal2')::text,true);
SET LOCAL ROLE authenticated;
DO $active$
BEGIN
  IF NOT public.kol_active_actor_v1() OR NOT EXISTS
    (SELECT 1 FROM public.ai_dispatcher_events WHERE id=current_setting('kol.qa.event')::uuid) THEN
    RAISE EXCEPTION 'KOL_QA_ACTIVE_EVENT_READ_FAILED';
  END IF;
END
$active$;
SELECT set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('kol.qa.blocked'),'role','authenticated','aal','aal2')::text,true);
DO $blocked$
DECLARE visible boolean;
BEGIN
  IF public.kol_active_actor_v1() THEN RAISE EXCEPTION 'KOL_QA_BLOCKED_ACTOR_ACTIVE'; END IF;
  SELECT EXISTS(SELECT 1 FROM public.ai_dispatcher_events WHERE id=current_setting('kol.qa.event')::uuid) INTO visible;
  IF visible = current_setting('kol.qa.expect_guard')::boolean THEN
    RAISE EXCEPTION 'KOL_QA_BLOCKED_EVENT_UNEXPECTED_VISIBILITY: %',visible;
  END IF;
  RAISE NOTICE 'KOL_QA_BLOCKED_EVENT_EXPECTED_VISIBILITY: %',visible;
END
$blocked$;
RESET ROLE;
ROLLBACK;
