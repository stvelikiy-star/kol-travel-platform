-- Allow the client assistant to read only approved public knowledge.
-- Authenticated active actors only; no anonymous Data API access.
begin;

drop policy if exists kol_ai_materials_published_public_read_client_v1
  on public.kol_ai_materials_v1;

create policy kol_ai_materials_published_public_read_client_v1
  on public.kol_ai_materials_v1
  for select
  to authenticated
  using (
    (select public.kol_active_actor_v1())
    and audience = 'public'
    and status = 'published'
  );

commit;
