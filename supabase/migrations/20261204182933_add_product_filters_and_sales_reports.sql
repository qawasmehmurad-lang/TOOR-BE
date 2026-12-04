create or replace function public.get_filtered_product_ids(
  p_gender text default 'unisex',
  p_search text default null,
  p_category_id uuid default null,
  p_min_price numeric default null,
  p_max_price numeric default null,
  p_color text default null,
  p_size text default null,
  p_offset integer default 0,
  p_limit integer default 24
)
returns setof uuid
language sql
stable
set search_path to ''
as $function$
  select p.id
  from public.products p
  where p.status = 'active'
    and p.stock_quantity > 0
    and (nullif(btrim(p_search),'') is null or p.name ilike '%'||btrim(p_search)||'%')
    and (p_category_id is null or p.category_id = p_category_id or exists (
      select 1 from public.categories sub
      where sub.id = p.category_id and sub.parent_id = p_category_id
    ))
    and (p_min_price is null or p.price_jod >= greatest(p_min_price,0))
    and (p_max_price is null or p.price_jod <= greatest(p_max_price,0))
    and (nullif(btrim(p_color),'') is null or exists (
      select 1 from public.product_variants v
      where v.product_id = p.id and v.stock_quantity > 0
        and lower(btrim(coalesce(v.color,''))) = lower(btrim(p_color))
    ))
    and (nullif(btrim(p_size),'') is null or exists (
      select 1 from public.product_variants v
      where v.product_id = p.id and v.stock_quantity > 0
        and lower(btrim(coalesce(v.size,''))) = lower(btrim(p_size))
    ))
  order by
    case when p_gender in ('male','female') and p.target_gender=p_gender then 0
         when p.target_gender='unisex' then 1
         else 2 end,
    p.created_at desc
  offset greatest(coalesce(p_offset,0),0)
  limit least(greatest(coalesce(p_limit,24),1),100);
$function$;

grant execute on function public.get_filtered_product_ids(text,text,uuid,numeric,numeric,text,text,integer,integer) to anon, authenticated;

create or replace function public.get_sales_report_daily(
  p_days integer default 30,
  p_store_id uuid default null
)
returns table(
  report_day date,
  gross_jod numeric,
  commission_jod numeric,
  net_jod numeric,
  order_count bigint,
  units_sold bigint
)
language sql
stable
set search_path to ''
as $function$
  select
    (o.created_at at time zone 'Asia/Amman')::date as report_day,
    coalesce(sum(oi.line_total_jod),0)::numeric as gross_jod,
    coalesce(sum(oi.commission_jod),0)::numeric as commission_jod,
    coalesce(sum(oi.line_total_jod - oi.commission_jod),0)::numeric as net_jod,
    count(distinct o.id)::bigint as order_count,
    coalesce(sum(oi.quantity),0)::bigint as units_sold
  from public.order_items oi
  join public.orders o on o.id=oi.order_id
  where o.created_at >= now() - make_interval(days => least(greatest(coalesce(p_days,30),1),365))
    and o.status::text not in ('cancelled','returned')
    and (p_store_id is null or oi.store_id=p_store_id)
    and (
      (select private.is_admin())
      or exists(select 1 from public.stores s where s.id=oi.store_id and s.owner_id=auth.uid())
    )
  group by (o.created_at at time zone 'Asia/Amman')::date
  order by report_day;
$function$;
