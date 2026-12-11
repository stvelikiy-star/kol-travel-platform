-- The public key can execute only an HMAC-signed intake request.
-- The signing secret is stored separately in Supabase Vault as
-- kol_public_intake_hmac_v1 and must match Vercel's KOL_INTAKE_IP_HMAC_KEY.
create or replace function public.kol_public_intake_signed(
  p_payload text,
  p_signature text
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_request jsonb;
  v_secret text;
  v_expected text;
  v_signed_at_ms bigint;
begin
  if p_payload is null or pg_catalog.octet_length(p_payload) > 12000
     or p_signature is null or p_signature !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid signed intake request' using errcode = '22023';
  end if;

  select s.decrypted_secret into v_secret
  from vault.decrypted_secrets s
  where s.name = 'kol_public_intake_hmac_v1';

  if v_secret is null then
    raise exception 'intake signing secret unavailable' using errcode = '55000';
  end if;

  v_expected := pg_catalog.encode(extensions.hmac('kol_public_intake_v1:' || p_payload, v_secret, 'sha256'), 'hex');
  if v_expected is distinct from p_signature then
    raise exception 'invalid intake signature' using errcode = '42501';
  end if;

  begin
    v_request := p_payload::jsonb;
  exception when others then
    raise exception 'invalid signed intake payload' using errcode = '22023';
  end;

  if pg_catalog.jsonb_typeof(v_request) is distinct from 'object'
     or coalesce(v_request->>'signed_at_ms', '') !~ '^[0-9]{13}$'
     or pg_catalog.jsonb_typeof(v_request->'payload') is distinct from 'object'
     or coalesce(v_request->>'kind', '') not in ('order_request','booking_request','support') then
    raise exception 'invalid signed intake fields' using errcode = '22023';
  end if;

  v_signed_at_ms := (v_request->>'signed_at_ms')::bigint;
  if v_signed_at_ms < pg_catalog.floor(extract(epoch from pg_catalog.clock_timestamp()) * 1000)::bigint - 120000
     or v_signed_at_ms > pg_catalog.floor(extract(epoch from pg_catalog.clock_timestamp()) * 1000)::bigint + 30000 then
    raise exception 'expired intake signature' using errcode = '42501';
  end if;

  return public.kol_public_intake_atomic(
    (v_request->>'id')::uuid,
    v_request->>'kind',
    v_request->>'title',
    nullif(v_request->>'created_by', '')::uuid,
    v_request->'payload',
    v_request->>'fingerprint',
    v_request->>'phone_hash',
    v_request->>'ip_hash'
  );
end
$$;

revoke all on function public.kol_public_intake_signed(text,text) from public, anon, authenticated;
grant execute on function public.kol_public_intake_signed(text,text) to anon, authenticated;
