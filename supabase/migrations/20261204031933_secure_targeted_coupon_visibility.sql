alter table public.coupons
  add column if not exists is_targeted boolean not null default false;

create or replace function public.get_available_coupon_ids()
returns table(coupon_id uuid)
language sql
security invoker
set search_path=''
as $function$
  select c.id
  from public.coupons c
  where c.is_active=true
    and c.starts_at<=now()
    and c.expires_at>now()
    and (
      c.is_targeted=false
      or exists(select 1 from public.coupon_assignments ca where ca.coupon_id=c.id and ca.user_id=auth.uid())
    );
$function$;

revoke all on function public.get_available_coupon_ids() from public;
grant execute on function public.get_available_coupon_ids() to anon,authenticated,service_role;
