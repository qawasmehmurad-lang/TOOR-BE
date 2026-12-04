create or replace function private.track_admin_activity()
returns trigger language plpgsql security definer set search_path=''
as $$
declare v_actor uuid:=auth.uid(); v_entity uuid; v_old jsonb; v_new jsonb;
begin
  if not private.is_admin() then
    if tg_op='DELETE' then return old; else return new; end if;
  end if;
  if tg_op<>'INSERT' then v_old:=to_jsonb(old); end if;
  if tg_op<>'DELETE' then v_new:=to_jsonb(new); end if;
  begin v_entity:=coalesce(v_new->>'id',v_old->>'id')::uuid; exception when others then v_entity:=null; end;
  insert into public.admin_activity_log(admin_id,action,entity_type,entity_id,details)
  values(v_actor,lower(tg_op),tg_table_name,v_entity,jsonb_build_object('before',v_old,'after',v_new));
  if tg_op='DELETE' then return old; else return new; end if;
end $$;
revoke all on function private.track_admin_activity() from public,anon,authenticated;

create trigger admin_audit_stores after insert or update or delete on public.stores for each row execute function private.track_admin_activity();
create trigger admin_audit_orders after insert or update or delete on public.orders for each row execute function private.track_admin_activity();
create trigger admin_audit_merchant_applications after insert or update or delete on public.merchant_applications for each row execute function private.track_admin_activity();
create trigger admin_audit_courier_applications after insert or update or delete on public.courier_applications for each row execute function private.track_admin_activity();
create trigger admin_audit_coupons after insert or update or delete on public.coupons for each row execute function private.track_admin_activity();
create trigger admin_audit_ad_banners after insert or update or delete on public.ad_banners for each row execute function private.track_admin_activity();
create trigger admin_audit_ad_video_settings after insert or update or delete on public.ad_video_settings for each row execute function private.track_admin_activity();
create trigger admin_audit_settlements after insert or update or delete on public.settlements for each row execute function private.track_admin_activity();
create trigger admin_audit_settlement_requests after insert or update or delete on public.settlement_requests for each row execute function private.track_admin_activity();
create trigger admin_audit_support_reports after insert or update or delete on public.support_reports for each row execute function private.track_admin_activity();
