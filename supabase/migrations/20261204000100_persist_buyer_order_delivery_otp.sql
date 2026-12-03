create table if not exists public.buyer_order_delivery_codes (
  order_id uuid primary key references public.orders(id) on delete cascade,
  buyer_id uuid not null references auth.users(id) on delete cascade,
  delivery_otp text not null check (delivery_otp ~ '^[0-9]{6}$'),
  created_at timestamptz not null default now()
);

alter table public.buyer_order_delivery_codes enable row level security;
revoke all on public.buyer_order_delivery_codes from anon, authenticated;
grant select, insert on public.buyer_order_delivery_codes to authenticated;

drop policy if exists buyer_reads_own_delivery_code on public.buyer_order_delivery_codes;
create policy buyer_reads_own_delivery_code
on public.buyer_order_delivery_codes for select to authenticated
using (buyer_id = (select auth.uid()));

drop policy if exists buyer_saves_matching_delivery_code on public.buyer_order_delivery_codes;
create policy buyer_saves_matching_delivery_code
on public.buyer_order_delivery_codes for insert to authenticated
with check (
  buyer_id = (select auth.uid())
  and exists (
    select 1 from public.orders o
    where o.id = order_id
      and o.buyer_id = (select auth.uid())
      and o.delivery_otp_hash = encode(extensions.digest(delivery_otp, 'sha256'), 'hex')
  )
);
