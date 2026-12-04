create table if not exists public.product_alert_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  notify_price_drop boolean not null default true,
  notify_back_in_stock boolean not null default true,
  target_price_jod numeric(12,3),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id,product_id),
  constraint product_alert_target_price_nonnegative check(target_price_jod is null or target_price_jod>=0)
);
alter table public.product_alert_subscriptions enable row level security;
create policy "product alert subscriptions owner manage" on public.product_alert_subscriptions for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
grant select,insert,update,delete on public.product_alert_subscriptions to authenticated;

create table if not exists public.favorite_groups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check(length(btrim(name)) between 1 and 50),
  created_at timestamptz not null default now(),
  unique(user_id,name), unique(id,user_id)
);
alter table public.favorite_groups enable row level security;
create policy "favorite groups owner manage" on public.favorite_groups for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
grant select,insert,update,delete on public.favorite_groups to authenticated;

create table if not exists public.favorite_group_items (
  group_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(group_id,product_id),
  constraint favorite_group_items_owner_group_fk foreign key(group_id,user_id) references public.favorite_groups(id,user_id) on delete cascade
);
alter table public.favorite_group_items enable row level security;
create policy "favorite group items owner manage" on public.favorite_group_items for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and exists(select 1 from public.favorite_groups g where g.id=group_id and g.user_id=(select auth.uid())));
grant select,insert,delete on public.favorite_group_items to authenticated;

create table if not exists public.product_change_log (
  id uuid primary key default gen_random_uuid(), product_id uuid not null, store_id uuid, actor_id uuid, actor_role text,
  change_type text not null, before_data jsonb, after_data jsonb, created_at timestamptz not null default now()
);
create index if not exists product_change_log_product_created_idx on public.product_change_log(product_id,created_at desc);
create index if not exists product_change_log_store_created_idx on public.product_change_log(store_id,created_at desc);
alter table public.product_change_log enable row level security;
create policy "product change log owner or admin read" on public.product_change_log for select to authenticated using(private.is_admin() or private.owns_store(store_id));
grant select on public.product_change_log to authenticated;

create table if not exists public.admin_activity_log (
  id uuid primary key default gen_random_uuid(), admin_id uuid, action text not null, entity_type text not null,
  entity_id uuid, details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index if not exists admin_activity_log_created_idx on public.admin_activity_log(created_at desc);
alter table public.admin_activity_log enable row level security;
create policy "admin activity log admin read" on public.admin_activity_log for select to authenticated using(private.is_admin());
grant select on public.admin_activity_log to authenticated;

create or replace function private.track_product_changes_and_alerts()
returns trigger language plpgsql security definer set search_path=''
as $$
declare v_actor uuid:=auth.uid(); v_role text; v_price_changed boolean:=false; v_stock_changed boolean:=false; v_low_stock_changed boolean:=false;
begin
  select p.role::text into v_role from public.profiles p where p.id=v_actor;
  v_price_changed:=new.price_jod<old.price_jod;
  v_stock_changed:=old.stock_quantity<=0 and new.stock_quantity>0;
  v_low_stock_changed:=old.stock_quantity>5 and new.stock_quantity between 1 and 5;
  insert into public.product_change_log(product_id,store_id,actor_id,actor_role,change_type,before_data,after_data)
  values(new.id,new.store_id,v_actor,v_role,
    case when new.status is distinct from old.status then 'status' when new.price_jod is distinct from old.price_jod then 'price' when new.stock_quantity is distinct from old.stock_quantity then 'stock' else 'details' end,
    jsonb_build_object('name',old.name,'price_jod',old.price_jod,'stock_quantity',old.stock_quantity,'status',old.status,'description',old.description,'category_id',old.category_id),
    jsonb_build_object('name',new.name,'price_jod',new.price_jod,'stock_quantity',new.stock_quantity,'status',new.status,'description',new.description,'category_id',new.category_id));
  if coalesce(v_role,'')='admin' then
    insert into public.admin_activity_log(admin_id,action,entity_type,entity_id,details)
    values(v_actor,'update_product','product',new.id,jsonb_build_object('before_status',old.status,'after_status',new.status,'before_price',old.price_jod,'after_price',new.price_jod));
  end if;
  if v_price_changed then
    insert into public.notifications(user_id,title,body,kind,data)
    select a.user_id,'انخفض سعر منتج تتابعه',new.name||' أصبح بسعر '||new.price_jod||' د.أ','product_price_drop',jsonb_build_object('product_id',new.id,'destination','product')
    from public.product_alert_subscriptions a where a.product_id=new.id and a.notify_price_drop and (a.target_price_jod is null or new.price_jod<=a.target_price_jod)
    union
    select f.user_id,'انخفض سعر منتج في مفضلتك',new.name||' أصبح بسعر '||new.price_jod||' د.أ','favorite_price_drop',jsonb_build_object('product_id',new.id,'destination','product')
    from public.favorites f where f.product_id=new.id;
  end if;
  if v_stock_changed then
    insert into public.notifications(user_id,title,body,kind,data)
    select a.user_id,'عاد المنتج إلى المخزون',new.name||' متوفر الآن من جديد','product_back_in_stock',jsonb_build_object('product_id',new.id,'destination','product')
    from public.product_alert_subscriptions a where a.product_id=new.id and a.notify_back_in_stock
    union
    select f.user_id,'عاد منتج من مفضلتك إلى المخزون',new.name||' متوفر الآن من جديد','favorite_back_in_stock',jsonb_build_object('product_id',new.id,'destination','product')
    from public.favorites f where f.product_id=new.id;
  elsif v_low_stock_changed then
    insert into public.notifications(user_id,title,body,kind,data)
    select a.user_id,'اقترب نفاد المنتج الذي تتابعه',new.name||' لم يتبق منه سوى '||new.stock_quantity||' قطع','product_low_stock',jsonb_build_object('product_id',new.id,'destination','product')
    from public.product_alert_subscriptions a where a.product_id=new.id and a.notify_back_in_stock
    union
    select f.user_id,'اقترب نفاد منتج في مفضلتك',new.name||' لم يتبق منه سوى '||new.stock_quantity||' قطع','favorite_low_stock',jsonb_build_object('product_id',new.id,'destination','product')
    from public.favorites f where f.product_id=new.id;
  end if;
  return new;
end $;
revoke all on function private.track_product_changes_and_alerts() from public,anon,authenticated;
create trigger products_track_changes_and_alerts after update on public.products for each row
when (old.name is distinct from new.name or old.price_jod is distinct from new.price_jod or old.stock_quantity is distinct from new.stock_quantity or old.status is distinct from new.status or old.description is distinct from new.description or old.category_id is distinct from new.category_id)
execute function private.track_product_changes_and_alerts();

create or replace function public.get_store_product_performance(p_days integer default 30,p_store_id uuid default null)
returns table(product_id uuid,product_name text,sales bigint,revenue_jod numeric,average_rating numeric,review_count bigint,stock_quantity integer,status text)
language sql stable set search_path=''
as $$
  select p.id,p.name,coalesce(sales.units,0)::bigint,coalesce(sales.revenue,0)::numeric,
    coalesce(reviews.average_rating,0)::numeric,coalesce(reviews.review_count,0)::bigint,p.stock_quantity,p.status::text
  from public.products p
  left join lateral (
    select sum(oi.quantity)::bigint as units,sum(oi.line_total_jod)::numeric as revenue
    from public.order_items oi join public.orders o on o.id=oi.order_id
    where oi.product_id=p.id and o.created_at>=now()-make_interval(days=>least(greatest(coalesce(p_days,30),1),365)) and o.status::text not in ('cancelled','returned')
  ) sales on true
  left join lateral (
    select avg(pr.rating)::numeric as average_rating,count(*)::bigint as review_count
    from public.product_reviews pr where pr.product_id=p.id and pr.is_approved
  ) reviews on true
  where (p_store_id is null or p.store_id=p_store_id)
    and ((select private.is_admin()) or (p_store_id is not null and private.owns_store(p_store_id)))
  order by coalesce(sales.units,0) desc,p.name limit 200;
$$;
revoke all on function public.get_store_product_performance(integer,uuid) from public,anon;
grant execute on function public.get_store_product_performance(integer,uuid) to authenticated;

create or replace function public.get_store_performance(p_days integer default 30)
returns table(store_id uuid,store_name text,orders bigint,units_sold bigint,revenue_jod numeric,commission_jod numeric,net_jod numeric,product_count bigint)
language sql stable set search_path=''
as $$
  select s.id,s.name,coalesce(sales.orders,0)::bigint,coalesce(sales.units,0)::bigint,
    coalesce(sales.revenue,0)::numeric,coalesce(sales.commission,0)::numeric,coalesce(sales.net,0)::numeric,
    (select count(*) from public.products p where p.store_id=s.id)::bigint
  from public.stores s
  left join lateral (
    select count(distinct o.id)::bigint as orders,sum(oi.quantity)::bigint as units,
      sum(oi.line_total_jod)::numeric as revenue,sum(oi.commission_jod)::numeric as commission,
      sum(oi.line_total_jod-oi.commission_jod)::numeric as net
    from public.order_items oi join public.orders o on o.id=oi.order_id
    where oi.store_id=s.id and o.created_at>=now()-make_interval(days=>least(greatest(coalesce(p_days,30),1),365)) and o.status::text not in ('cancelled','returned')
  ) sales on true
  where (select private.is_admin()) or s.owner_id=(select auth.uid())
  order by coalesce(sales.revenue,0) desc;
$$;
revoke all on function public.get_store_performance(integer) from public,anon;
grant execute on function public.get_store_performance(integer) to authenticated;
