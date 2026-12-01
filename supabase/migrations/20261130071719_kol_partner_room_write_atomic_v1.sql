-- Partner-owned room draft workflow; no change to inventory, bookings or payments.
revoke insert, update, delete on table public.rooms from anon, authenticated;

create or replace function private.partner_room_write_atomic_internal(
 p_stay_id uuid, p_room_id uuid, p_action text, p_request_id text,
 p_title text, p_capacity integer, p_price numeric
) returns jsonb language plpgsql security definer set search_path=''
as $$
declare
 v_actor uuid:=auth.uid();
 v_role text;
 v_business uuid;
 v_room public.rooms%rowtype;
 v_previous public.audit_logs%rowtype;
 v_input jsonb;
 v_action text;
 v_title text:=pg_catalog.btrim(coalesce(p_title,''));
 v_status text;
 v_id uuid;
 v_before jsonb;
begin
 if v_actor is null then raise exception 'not_authenticated' using errcode='28000'; end if;
 if p_stay_id is null or p_action is null or p_action not in ('create','update','submit')
 or p_request_id is null or pg_catalog.length(pg_catalog.btrim(p_request_id))<8 or pg_catalog.length(p_request_id)>128
 or (p_action='create' and p_room_id is not null) or (p_action<>'create' and p_room_id is null)
 then raise exception 'room_request_invalid' using errcode='22023'; end if;
 -- Scope the role against the actual stay, not any business identifier from the form.
 select s.business_id,ur.role into v_business,v_role
 from public.stays s join public.partner_profiles pp on pp.business_id=s.business_id
 join public.user_roles ur on ur.user_id=pp.user_id and ur.is_active and ur.role in ('partner_owner','partner_manager')
   and (ur.scope_id is null or ur.scope_id=s.business_id)
 join public.user_profiles up on up.user_id=pp.user_id and up.status='active'
 join public.partners p on p.id=s.business_id
 where s.id=p_stay_id and pp.user_id=v_actor and p.status in ('pending','approved')
   and p.business_status in ('online','offline','paused')
   and s.status not in ('archived','blocked','suspended')
 order by case ur.role when 'partner_owner' then 0 else 1 end limit 1;
 if v_business is null or p_stay_id='41000000-0000-0000-0000-000000000001'::uuid
 then raise exception 'partner_room_not_authorized' using errcode='42501'; end if;
 if p_action='submit' then
   if p_title is not null or p_capacity is not null or p_price is not null then
      raise exception 'room_submit_fields_invalid' using errcode='22023';
   end if;
 else
   if pg_catalog.length(v_title)<2 or pg_catalog.length(v_title)>160
      or p_capacity is null or p_capacity<1 or p_capacity>1000
      or p_price is null or p_price::text in ('NaN','Infinity','-Infinity')
      or p_price<=0 or p_price>10000000 or p_price<>pg_catalog.round(p_price,2)
   then raise exception 'room_fields_invalid' using errcode='22023'; end if;
 end if;
 v_input:=pg_catalog.jsonb_build_object('stay_id',p_stay_id,'business_id',v_business,'room_id',p_room_id,'action',p_action,'title',p_title,'capacity',p_capacity,'price',p_price);
 v_action:='partner_room_'||p_action;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_actor::text),pg_catalog.hashtext(p_request_id));
 select * into v_previous from public.audit_logs where actor_id=v_actor and request_id=p_request_id order by created_at,id limit 1;
 if found then
   if v_previous.action is distinct from v_action or v_previous.entity_type is distinct from 'rooms'
      or v_previous.after->'input' is distinct from v_input
   then raise exception 'room_idempotency_payload_conflict' using errcode='23505'; end if;
   if not exists(select 1 from public.rooms where id=v_previous.entity_id and stay_id=p_stay_id and business_id=v_business)
   then raise exception 'partner_room_not_authorized' using errcode='42501'; end if;
   return pg_catalog.jsonb_build_object('ok',true,'room_id',v_previous.entity_id,'status',v_previous.after->>'status','idempotent',true);
 end if;
 if p_action='create' then
   insert into public.rooms(stay_id,business_id,title,capacity,price_per_night,status)
   values(p_stay_id,v_business,v_title,p_capacity,p_price,'draft') returning id into v_id;
   v_status:='draft';
 else
   select * into v_room from public.rooms where id=p_room_id and stay_id=p_stay_id and business_id=v_business for update;
   if not found then raise exception 'partner_room_not_authorized' using errcode='42501'; end if;
   v_id:=v_room.id;
   v_before:=pg_catalog.jsonb_build_object('status',v_room.status,'title',v_room.title,'capacity',v_room.capacity,'price',v_room.price_per_night);
   if p_action='update' then
     if v_room.status not in ('draft','rejected','under_review','approved') then raise exception 'room_not_editable' using errcode='P0001'; end if;
     -- Never reduce capacity below a live reservation; do not alter any reservation or calendar.
     if p_capacity<v_room.capacity and exists(select 1 from public.bookings b where b.business_id=v_business and b.booking_type='stay' and b.object_id=v_id
       and b.status in ('pending','confirmed','checked_in') and coalesce(b.end_date,b.start_date)>=current_date and b.guests_count>p_capacity)
     then raise exception 'room_capacity_conflicts_with_booking' using errcode='P0001'; end if;
     update public.rooms set title=v_title,capacity=p_capacity,price_per_night=p_price,status='draft',updated_at=pg_catalog.now() where id=v_id;
     v_status:='draft';
   else
     if v_room.status<>'draft' or pg_catalog.length(pg_catalog.btrim(v_room.title))<2 or v_room.capacity not between 1 and 1000
       or v_room.price_per_night<=0 or v_room.price_per_night>10000000 or v_room.price_per_night::text in ('NaN','Infinity','-Infinity')
     then raise exception 'room_not_submittable' using errcode='P0001'; end if;
     update public.rooms set status='under_review',updated_at=pg_catalog.now() where id=v_id;
     v_status:='under_review';
   end if;
 end if;
 insert into public.audit_logs(actor_id,actor_role,action,entity_type,entity_id,before,after,reason,request_id)
 values(v_actor,v_role,v_action,'rooms',v_id,v_before,pg_catalog.jsonb_build_object('input',v_input,'status',v_status),'Partner room draft workflow',p_request_id);
 return pg_catalog.jsonb_build_object('ok',true,'room_id',v_id,'status',v_status,'idempotent',false);
end;
$$;
revoke all on function private.partner_room_write_atomic_internal(uuid,uuid,text,text,text,integer,numeric) from public,anon,authenticated;
grant usage on schema private to authenticated;
grant execute on function private.partner_room_write_atomic_internal(uuid,uuid,text,text,text,integer,numeric) to authenticated;
create or replace function public.partner_room_write_atomic(
 p_stay_id uuid, p_room_id uuid, p_action text, p_request_id text,
 p_title text, p_capacity integer, p_price numeric
) returns jsonb language sql security invoker set search_path=''
as $$ select private.partner_room_write_atomic_internal(p_stay_id,p_room_id,p_action,p_request_id,p_title,p_capacity,p_price); $$;
revoke all on function public.partner_room_write_atomic(uuid,uuid,text,text,text,integer,numeric) from public,anon;
grant execute on function public.partner_room_write_atomic(uuid,uuid,text,text,text,integer,numeric) to authenticated;
