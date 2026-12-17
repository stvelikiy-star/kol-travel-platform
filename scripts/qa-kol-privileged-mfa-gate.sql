-- Disposable-only MFA gate regression. Synthetic identities and flag are rolled back.
BEGIN;
SET LOCAL lock_timeout='3s';
SET LOCAL statement_timeout='20s';
DO $fixture$
DECLARE
  a uuid:=gen_random_uuid(); f uuid:=gen_random_uuid(); c uuid:=gen_random_uuid();
  ae text:='kol-qa-'||a||'@invalid.example';
  fe text:='kol-qa-'||f||'@invalid.example';
  ce text:='kol-qa-'||c||'@invalid.example';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM private.kol_privileged_mfa_controls_v1 WHERE singleton) THEN
    RAISE EXCEPTION 'KOL_QA_MFA_CONTROL_MISSING';
  END IF;
  UPDATE private.kol_privileged_mfa_controls_v1 SET enabled=true WHERE singleton;
  INSERT INTO auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,
    raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
  VALUES (a,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',ae,'',now(),'{}','{}',now(),now()),
    (f,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',fe,'',now(),'{}','{}',now(),now()),
    (c,'00000000-0000-0000-0000-000000000000','authenticated','authenticated',ce,'',now(),'{}','{}',now(),now());
  INSERT INTO public.user_profiles(user_id,email,full_name,status)
  VALUES(a,ae,'QA super','active'),(f,fe,'QA finance','active'),(c,ce,'QA client','active');
  INSERT INTO public.user_roles(user_id,role,scope_id,is_active)
  VALUES(a,'super_admin',NULL,true),(f,'finance_admin',NULL,true),(c,'client',NULL,true);
  PERFORM set_config('kol.qa.mfa.super',a::text,true);
  PERFORM set_config('kol.qa.mfa.finance',f::text,true);
  PERFORM set_config('kol.qa.mfa.client',c::text,true);
END
$fixture$;
SET LOCAL ROLE authenticated;
DO $test$
DECLARE actor text; aal text; expected boolean; actual boolean;
BEGIN
  FOR actor,aal,expected IN SELECT * FROM (VALUES
    ('super','aal1',false),('super','aal2',true),
    ('finance','aal1',false),('finance','aal2',true),
    ('client','aal1',true),('client','aal2',true)
  ) AS cases(actor,aal,expected) LOOP
    PERFORM set_config('request.jwt.claims',jsonb_build_object(
      'sub',current_setting('kol.qa.mfa.'||actor),'role','authenticated','aal',aal)::text,true);
    SELECT public.kol_active_actor_v1() INTO actual;
    IF actual IS DISTINCT FROM expected THEN
      RAISE EXCEPTION 'KOL_QA_MFA_GATE_FAILED: % %',actor,aal;
    END IF;
  END LOOP;
END
$test$;
RESET ROLE;
ROLLBACK;
SELECT 'KOL_QA_MFA_GATE_ROLLBACK_PASS' AS result;
