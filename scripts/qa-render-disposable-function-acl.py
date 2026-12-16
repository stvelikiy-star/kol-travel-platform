#!/usr/bin/env python3
"""Emit SQL to reconcile function EXECUTE on a disposable restored database only.
The pinned snapshot is read-only. Run via the guarded local restore workflow.
"""
import argparse
import json
from pathlib import Path


def load_functions(snapshot):
    rows = [r for r in snapshot["objects"] if r["kind"] == "function"]
    if not rows:
        raise ValueError("Empty function snapshot")
    seen = set()
    for r in rows:
        key = (r["schema"], r["name"], r["identity"])
        if key in seen or r["schema"] not in ("public", "private"):
            raise ValueError("Invalid or duplicate function identity")
        if not isinstance(r["hash"], str) or len(r["hash"]) != 32:
            raise ValueError("Invalid function fingerprint")
        if set(r["flags"]) != {"anon", "authenticated", "service_role"} or not all(
            type(v) is bool for v in r["flags"].values()
        ):
            raise ValueError("Invalid privilege flags")
        seen.add(key)
    return rows


def render(rows):
    # Hex encoding prevents snapshot contents from becoming SQL syntax.
    payload = json.dumps(rows, ensure_ascii=True, separators=(",", ":")).encode().hex()
    return """BEGIN;
DO $reconcile$
DECLARE
  rows jsonb := convert_from(decode('""" + payload + """','hex'),'UTF8')::jsonb;
  r jsonb; f record; role_name text; target text; expected boolean; changed integer := 0;
BEGIN
  -- Validate every definition before any privilege change.
  FOR r IN SELECT value FROM jsonb_array_elements(rows) LOOP
    SELECT p.oid, md5(pg_get_functiondef(p.oid)) AS hash INTO f
    FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname=r->>'schema' AND p.proname=r->>'name' AND p.prokind='f'
      AND pg_get_function_identity_arguments(p.oid)=r->>'identity';
    IF NOT FOUND OR f.hash IS DISTINCT FROM r->>'hash' THEN
      RAISE EXCEPTION 'KOL_QA_ACL_DEFINITION_MISMATCH: %.%',r->>'schema',r->>'name';
    END IF;
  END LOOP;
  FOR r IN SELECT value FROM jsonb_array_elements(rows) LOOP
    SELECT p.oid, n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) AS args
      INTO STRICT f FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname=r->>'schema' AND p.proname=r->>'name' AND p.prokind='f'
      AND pg_get_function_identity_arguments(p.oid)=r->>'identity';
    IF EXISTS (SELECT 1 FROM unnest(ARRAY['anon','authenticated','service_role']) AS x(role)
      WHERE has_function_privilege(x.role,f.oid,'EXECUTE') IS DISTINCT FROM (r->'flags'->>x.role)::boolean) THEN
      target:=format('%I.%I(%s)',f.nspname,f.proname,f.args);
      EXECUTE 'REVOKE EXECUTE ON FUNCTION '||target||' FROM PUBLIC, anon, authenticated, service_role';
      FOREACH role_name IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
        expected:=(r->'flags'->>role_name)::boolean;
        IF expected THEN
          EXECUTE 'GRANT EXECUTE ON FUNCTION '||target||' TO '||quote_ident(role_name);
        END IF;
      END LOOP;
      changed:=changed+1;
    END IF;
    FOREACH role_name IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
      IF has_function_privilege(role_name,f.oid,'EXECUTE') IS DISTINCT FROM (r->'flags'->>role_name)::boolean THEN
        RAISE EXCEPTION 'KOL_QA_ACL_EFFECTIVE_MISMATCH: %.% role %',f.nspname,f.proname,role_name;
      END IF;
    END LOOP;
  END LOOP;
  RAISE NOTICE 'KOL_QA_RESTORED_FUNCTION_ACL_MATCH changed=%',changed;
END
$reconcile$;
COMMIT;
"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--snapshot", type=Path, required=True)
    args = parser.parse_args()
    print(render(load_functions(json.loads(args.snapshot.read_text()))))


if __name__ == "__main__":
    main()
