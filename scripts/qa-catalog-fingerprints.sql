-- Read-only catalog fingerprints. Definitions are hashed and never exported.
WITH objects AS (
 SELECT 'function' kind,n.nspname schema,p.proname name,pg_get_function_identity_arguments(p.oid) identity,
 md5(pg_get_functiondef(p.oid)) hash,
 jsonb_build_object('anon',has_function_privilege('anon',p.oid,'EXECUTE'),
 'authenticated',has_function_privilege('authenticated',p.oid,'EXECUTE'),
 'service_role',has_function_privilege('service_role',p.oid,'EXECUTE')) flags
 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
 WHERE n.nspname IN ('public','private') AND p.prokind='f'
 UNION ALL
 SELECT 'trigger',n.nspname,c.relname,t.tgname,md5(pg_get_triggerdef(t.oid,true)),jsonb_build_object('enabled',t.tgenabled)
 FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid JOIN pg_namespace n ON n.oid=c.relnamespace
 WHERE NOT t.tgisinternal AND n.nspname IN ('public','private')
 UNION ALL
 SELECT 'index',n.nspname,c.relname,ic.relname,md5(pg_get_indexdef(i.indexrelid)),
 jsonb_build_object('unique',i.indisunique,'valid',i.indisvalid,'ready',i.indisready)
 FROM pg_index i JOIN pg_class c ON c.oid=i.indrelid JOIN pg_class ic ON ic.oid=i.indexrelid
 JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname IN ('public','private')
)
SELECT jsonb_build_object('captured_at',now(),'objects',jsonb_agg(to_jsonb(objects) ORDER BY kind,schema,name,identity)) AS snapshot
FROM objects;
