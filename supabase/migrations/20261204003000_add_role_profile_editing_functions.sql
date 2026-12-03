create or replace function public.update_courier_personal_details(
  p_alternate_phone text,
  p_vehicle_type text,
  p_vehicle_plate text,
  p_city text
) returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  update public.courier_applications
  set alternate_phone = nullif(btrim(p_alternate_phone), ''),
      vehicle_type = btrim(p_vehicle_type),
      vehicle_plate = btrim(p_vehicle_plate),
      city = btrim(p_city),
      updated_at = now()
  where user_id = auth.uid();
  if not found then raise exception 'Courier application not found'; end if;
end;
$$;

create or replace function public.update_merchant_application_personal_details(
  p_proposed_store_name text,
  p_contact_phone text,
  p_alternate_phone text,
  p_city text,
  p_business_description text,
  p_street_address text
) returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  update public.merchant_applications
  set proposed_store_name = btrim(p_proposed_store_name),
      contact_phone = btrim(p_contact_phone),
      alternate_phone = nullif(btrim(p_alternate_phone), ''),
      city = btrim(p_city),
      business_description = nullif(btrim(p_business_description), ''),
      street_address = nullif(btrim(p_street_address), '')
  where user_id = auth.uid()
    and status in ('pending','rejected');
  if not found then raise exception 'Editable merchant application not found'; end if;
end;
$$;

revoke all on function public.update_courier_personal_details(text,text,text,text) from public, anon;
revoke all on function public.update_merchant_application_personal_details(text,text,text,text,text,text) from public, anon;
grant execute on function public.update_courier_personal_details(text,text,text,text) to authenticated;
grant execute on function public.update_merchant_application_personal_details(text,text,text,text,text,text) to authenticated;
