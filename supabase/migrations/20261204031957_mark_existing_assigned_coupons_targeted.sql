update public.coupons c
set is_targeted=true
where exists(select 1 from public.coupon_assignments ca where ca.coupon_id=c.id)
  and c.is_targeted=false;
