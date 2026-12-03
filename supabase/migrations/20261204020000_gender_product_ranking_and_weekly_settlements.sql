-- Buyer gender preference, product ranking, and weekly settlement requests.
alter table public.profiles add column if not exists gender text;
alter table public.profiles drop constraint if exists profiles_gender_check;
alter table public.profiles add constraint profiles_gender_check check (gender is null or gender in ('male','female'));

alter table public.products add column if not exists target_gender text not null default 'unisex';
alter table public.products drop constraint if exists products_target_gender_check;
alter table public.products add constraint products_target_gender_check check (target_gender in ('male','female','unisex'));
update public.products p
set target_gender = case
  when coalesce(c.name_ar,'') ~* '(رجالي|رجال|للرجال|ذكور)' or coalesce(parent.name_ar,'') ~* '(رجالي|رجال|للرجال|ذكور)' then 'male'
  when coalesce(c.name_ar,'') ~* '(نسائي|ستاتي|نساء|للاناث|للبنات|حريمي)' or coalesce(parent.name_ar,'') ~* '(نسائي|ستاتي|نساء|للاناث|للبنات|حريمي)' then 'female'
  else 'unisex' end
from public.categories c
left join public.categories parent on parent.id=c.parent_id
where p.category_id=c.id;

create table if not exists public.payout_accounts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  payout_method text not null check (payout_method in ('zain_cash','orange_money','uwallet','cliq')),
  account_holder_name text not null,
  wallet_phone text,
  cliq_alias text,
  updated_at timestamptz not null default now(),
  constraint payout_accounts_method_details_check check (
    (payout_method='cliq' and nullif(btrim(cliq_alias),'') is not null)
    or (payout_method<>'cliq' and nullif(btrim(wallet_phone),'') is not null)
  )
);
alter table public.payout_accounts enable row level security;
drop policy if exists payout_accounts_owner_read on public.payout_accounts;
create policy payout_accounts_owner_read on public.payout_accounts for select to authenticated using (user_id=(select auth.uid()) or private.is_admin());
drop policy if exists payout_accounts_owner_insert on public.payout_accounts;
create policy payout_accounts_owner_insert on public.payout_accounts for insert to authenticated with check (user_id=(select auth.uid()));
drop policy if exists payout_accounts_owner_update on public.payout_accounts;
create policy payout_accounts_owner_update on public.payout_accounts for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
grant select,insert,update on public.payout_accounts to authenticated;

create table if not exists public.settlement_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete restrict,
  requester_role text not null check (requester_role in ('merchant','courier')),
  store_id uuid references public.stores(id) on delete restrict,
  week_start date not null,
  week_end date not null,
  gross_jod numeric(12,3) not null default 0,
  commission_jod numeric(12,3) not null default 0,
  net_jod numeric(12,3) not null default 0,
  status text not null default 'pending' check (status in ('pending','approved','rejected','paid')),
  admin_note text,
  requested_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  paid_at timestamptz,
  unique(requester_id,week_start),
  check (week_end>=week_start),
  check ((requester_role='merchant' and store_id is not null) or (requester_role='courier' and store_id is null))
);
create index if not exists settlement_requests_status_week_idx on public.settlement_requests(status,week_start desc);
create index if not exists settlement_requests_store_idx on public.settlement_requests(store_id,week_start desc);
alter table public.settlement_requests enable row level security;
drop policy if exists settlement_requests_owner_read on public.settlement_requests;
create policy settlement_requests_owner_read on public.settlement_requests for select to authenticated using (requester_id=(select auth.uid()) or private.is_admin());
grant select on public.settlement_requests to authenticated;

create or replace function public.get_prioritized_product_ids(p_gender text default 'unisex',p_search text default null,p_offset integer default 0,p_limit integer default 24)
returns setof uuid language sql stable security invoker set search_path=''
as $function$
  select p.id from public.products p
  where p.status='active' and p.stock_quantity>0
    and (nullif(btrim(p_search),'') is null or p.name ilike '%'||btrim(p_search)||'%')
  order by case when p_gender in ('male','female') and p.target_gender=p_gender then 0
                when p.target_gender='unisex' then 1 else 2 end,
           p.created_at desc
  offset greatest(coalesce(p_offset,0),0)
  limit least(greatest(coalesce(p_limit,24),1),100);
$function$;
revoke all on function public.get_prioritized_product_ids(text,text,integer,integer) from public;
grant execute on function public.get_prioritized_product_ids(text,text,integer,integer) to anon,authenticated;

create or replace function public.request_weekly_settlement()
returns uuid language plpgsql security definer set search_path=''
as $function$
declare
  v_user uuid := auth.uid();
  v_role text;
  v_store uuid;
  v_week_start date := date_trunc('week', timezone('Asia/Amman', now()))::date;
  v_week_end date := timezone('Asia/Amman', now())::date;
  v_gross numeric(12,3) := 0;
  v_commission numeric(12,3) := 0;
  v_id uuid;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select role::text into v_role from public.profiles where id=v_user and is_blocked=false;
  if v_role is null or v_role not in ('merchant','courier') then raise exception 'Merchant or courier account required'; end if;
  if not exists(select 1 from public.payout_accounts where user_id=v_user) then raise exception 'Complete payout account details first'; end if;
  if exists(select 1 from public.settlement_requests where requester_id=v_user and week_start=v_week_start) then raise exception 'One settlement request per week is allowed'; end if;
  if v_role='merchant' then
    select id into v_store from public.stores where owner_id=v_user and status='active';
    if v_store is null then raise exception 'An active store is required'; end if;
    select coalesce(sum(oi.line_total_jod),0),coalesce(sum(oi.commission_jod),0)
    into v_gross,v_commission
    from public.order_items oi join public.orders o on o.id=oi.order_id
    where oi.store_id=v_store and o.status='delivered'
      and timezone('Asia/Amman',o.delivered_at)::date between v_week_start and v_week_end;
  else
    select coalesce(sum(amount_jod),0) into v_gross
    from public.courier_earnings where courier_id=v_user and status='pending'
      and timezone('Asia/Amman',earned_at)::date between v_week_start and v_week_end;
  end if;
  if v_gross<=0 then raise exception 'No payable balance in this week'; end if;
  insert into public.settlement_requests(requester_id,requester_role,store_id,week_start,week_end,gross_jod,commission_jod,net_jod)
  values(v_user,v_role,v_store,v_week_start,v_week_end,v_gross,v_commission,v_gross-v_commission)
  returning id into v_id;
  return v_id;
end;
$function$;
revoke all on function public.request_weekly_settlement() from public;
grant execute on function public.request_weekly_settlement() to authenticated;

create or replace function public.admin_review_settlement_request(p_request_id uuid,p_approve boolean,p_note text default null)
returns boolean language plpgsql security definer set search_path=''
as $function$
declare v_request public.settlement_requests%rowtype;
begin
  if auth.uid() is null or not private.is_admin() then raise exception 'Administrator access required'; end if;
  select * into v_request from public.settlement_requests where id=p_request_id for update;
  if not found or v_request.status<>'pending' then raise exception 'Pending settlement request not found'; end if;
  update public.settlement_requests set status=case when p_approve then 'approved' else 'rejected' end,
    admin_note=nullif(btrim(p_note),''),reviewed_by=auth.uid(),reviewed_at=now() where id=p_request_id;
  insert into public.notifications(user_id,title,body,kind,data)
  values(v_request.requester_id,
    case when p_approve then 'تمت الموافقة على طلب التسوية' else 'تم رفض طلب التسوية' end,
    case when p_approve then 'وافقت الإدارة على تسويتك الأسبوعية، وسيتم تحويل المبلغ إلى وسيلة الدفع المسجلة.' else coalesce(nullif(btrim(p_note),''),'راجِع الإدارة لمعرفة سبب الرفض.') end,
    'settlement',jsonb_build_object('settlement_request_id',p_request_id,'destination','dashboard','status',case when p_approve then 'approved' else 'rejected' end));
  return true;
end;
$function$;
revoke all on function public.admin_review_settlement_request(uuid,boolean,text) from public;
grant execute on function public.admin_review_settlement_request(uuid,boolean,text) to authenticated;

create or replace function public.admin_mark_settlement_request_paid(p_request_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $function$
declare v_request public.settlement_requests%rowtype;
begin
  if auth.uid() is null or not private.is_admin() then raise exception 'Administrator access required'; end if;
  select * into v_request from public.settlement_requests where id=p_request_id for update;
  if not found or v_request.status<>'approved' then raise exception 'Approved settlement request not found'; end if;
  if v_request.requester_role='merchant' then
    insert into public.settlements(store_id,period_start,period_end,gross_jod,commission_jod,net_jod,status,paid_at)
    values(v_request.store_id,v_request.week_start,v_request.week_end,v_request.gross_jod,v_request.commission_jod,v_request.net_jod,'paid',now())
    on conflict(store_id,period_start,period_end) do update set gross_jod=excluded.gross_jod,commission_jod=excluded.commission_jod,net_jod=excluded.net_jod,status='paid',paid_at=now();
  else
    update public.courier_earnings set status='paid',paid_at=now()
    where courier_id=v_request.requester_id and status='pending'
      and timezone('Asia/Amman',earned_at)::date between v_request.week_start and v_request.week_end;
  end if;
  update public.settlement_requests set status='paid',paid_at=now() where id=p_request_id;
  insert into public.notifications(user_id,title,body,kind,data)
  values(v_request.requester_id,'تم تحويل مستحقاتك','تم تسجيل التسوية الأسبوعية كمدفوعة. يرجى التحقق من وسيلة الدفع المسجلة.','settlement',
    jsonb_build_object('settlement_request_id',p_request_id,'destination','dashboard','status','paid'));
  return true;
end;
$function$;
revoke all on function public.admin_mark_settlement_request_paid(uuid) from public;
grant execute on function public.admin_mark_settlement_request_paid(uuid) to authenticated;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=''
as $function$
begin
  insert into public.profiles(id,full_name,phone,role,gender)
  values(new.id,coalesce(nullif(btrim(new.raw_user_meta_data->>'full_name'),''),''),
    nullif(btrim(new.raw_user_meta_data->>'phone'),''),'buyer',
    case when new.raw_user_meta_data->>'gender' in ('male','female') then new.raw_user_meta_data->>'gender' else null end);
  return new;
end;
$function$;
