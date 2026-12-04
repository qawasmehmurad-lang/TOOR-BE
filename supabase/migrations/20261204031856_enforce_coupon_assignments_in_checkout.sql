create or replace function public.get_available_coupon_ids()
returns table(coupon_id uuid)
language sql
security definer
set search_path=''
as $function$
  select c.id
  from public.coupons c
  where c.is_active=true
    and c.starts_at<=now()
    and c.expires_at>now()
    and (
      not exists(select 1 from public.coupon_assignments ca where ca.coupon_id=c.id)
      or exists(select 1 from public.coupon_assignments ca where ca.coupon_id=c.id and ca.user_id=auth.uid())
    );
$function$;

revoke all on function public.get_available_coupon_ids() from public;
grant execute on function public.get_available_coupon_ids() to anon,authenticated,service_role;

create or replace function public.enforce_coupon_assignment_redemption()
returns trigger
language plpgsql
security definer
set search_path=''
as $function$
begin
  if exists(select 1 from public.coupon_assignments ca where ca.coupon_id=new.coupon_id)
     and not exists(select 1 from public.coupon_assignments ca where ca.coupon_id=new.coupon_id and ca.user_id=new.user_id) then
    raise exception 'هذا الكوبون مخصص لمستخدمين محددين';
  end if;
  return new;
end;
$function$;

drop trigger if exists enforce_coupon_assignment_redemption on public.coupon_redemptions;
create trigger enforce_coupon_assignment_redemption
before insert on public.coupon_redemptions
for each row execute function public.enforce_coupon_assignment_redemption();

create or replace function public.preview_coupon(p_code text, p_items jsonb)
returns numeric
language plpgsql
security definer
set search_path=''
as $function$
declare
  v_user uuid:=auth.uid();
  v_coupon public.coupons%rowtype;
  v_subtotal numeric(12,3):=0;
  v_eligible numeric(12,3):=0;
  v_discount numeric(12,3):=0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Cart is empty'; end if;
  select * into v_coupon from public.coupons where upper(code)=upper(trim(p_code)) and is_active and starts_at<=now() and expires_at>now();
  if not found then raise exception 'كود الخصم غير صالح أو انتهت صلاحيته'; end if;

  if exists(select 1 from public.coupon_assignments ca where ca.coupon_id=v_coupon.id)
     and not exists(select 1 from public.coupon_assignments ca where ca.coupon_id=v_coupon.id and ca.user_id=v_user) then
    raise exception 'هذا الكوبون مخصص لمستخدمين محددين';
  end if;

  if (select count(*) from public.coupon_redemptions where coupon_id=v_coupon.id)>=coalesce(v_coupon.usage_limit,2147483647) then raise exception 'تم استنفاد عدد استخدامات هذا الكوبون'; end if;
  if (select count(*) from public.coupon_redemptions where coupon_id=v_coupon.id and user_id=v_user)>=v_coupon.per_user_limit then raise exception 'وصلت إلى الحد المسموح لاستخدام هذا الكوبون'; end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty:=greatest(1,least(1000,coalesce((v_item->>'quantity')::integer,1)));
    select * into v_product from public.products where id=(v_item->>'product_id')::uuid and status='active';
    if not found then raise exception 'Product is unavailable'; end if;
    v_subtotal:=v_subtotal+(v_product.price_jod*v_qty);
    if v_coupon.scope='cart' or exists(select 1 from public.coupon_products cp where cp.coupon_id=v_coupon.id and cp.product_id=v_product.id) then
      v_eligible:=v_eligible+(v_product.price_jod*v_qty);
      if v_coupon.scope='products' and not exists(select 1 from public.merchant_program_acceptances ma where ma.store_id=v_product.store_id and ma.coupons_accepted=true) then raise exception 'المتجر لم يوافق بعد على شروط حملات الخصم'; end if;
    end if;
  end loop;
  if v_coupon.scope='cart' and v_subtotal<v_coupon.minimum_cart_jod then raise exception 'الحد الأدنى للشراء هو % دينار',v_coupon.minimum_cart_jod; end if;
  if v_eligible<=0 then raise exception 'لا توجد منتجات مؤهلة لهذا الكوبون'; end if;
  if v_coupon.discount_type='percent' then v_discount:=round(v_eligible*v_coupon.discount_value/100,3); else v_discount:=least(v_coupon.discount_value,v_eligible); end if;
  if v_coupon.max_discount_jod is not null then v_discount:=least(v_discount,v_coupon.max_discount_jod); end if;
  return least(v_discount,v_subtotal);
end;
$function$;

revoke all on function public.enforce_coupon_assignment_redemption() from public,anon,authenticated;
revoke all on function public.preview_coupon(text,jsonb) from public,anon;
grant execute on function public.preview_coupon(text,jsonb) to authenticated,service_role;
