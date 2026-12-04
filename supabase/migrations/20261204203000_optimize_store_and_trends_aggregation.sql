create or replace function public.get_trending_product_stats(p_limit integer default 600)
returns table(product_id uuid, sales bigint, review_count bigint, average_rating numeric)
language sql
stable
set search_path = ''
as $function$
  with sales_by_product as (
    select oi.product_id, sum(oi.quantity)::bigint as sales
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where o.status not in ('cancelled', 'returned', 'return_requested')
    group by oi.product_id
  ),
  reviews_by_product as (
    select r.product_id,
           count(*)::bigint as review_count,
           avg(r.rating)::numeric as average_rating
    from public.product_reviews r
    where r.is_approved = true
    group by r.product_id
  )
  select p.id,
         coalesce(s.sales, 0)::bigint,
         coalesce(r.review_count, 0)::bigint,
         coalesce(r.average_rating, 0)::numeric
  from public.products p
  left join sales_by_product s on s.product_id = p.id
  left join reviews_by_product r on r.product_id = p.id
  where p.status = 'active' and p.stock_quantity > 0
  order by coalesce(s.sales, 0) desc,
           coalesce(r.average_rating, 0) desc,
           coalesce(r.review_count, 0) desc,
           p.created_at desc
  limit least(greatest(coalesce(p_limit, 600), 1), 600);
$function$;

create or replace function public.get_store_category_rankings()
returns table(category_id uuid, ranking_score numeric)
language sql
stable
set search_path = ''
as $function$
  with root_categories as (
    select c.id
    from public.categories c
    where c.is_active = true and c.parent_id is null
  ),
  product_stats as (
    select p.category_id,
           count(*)::numeric as product_count,
           max(p.created_at) as latest_product_at
    from public.products p
    where p.status = 'active'
    group by p.category_id
  ),
  sales_stats as (
    select p.category_id,
           sum(oi.quantity)::numeric as sales_quantity
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    join public.products p on p.id = oi.product_id
    where p.status = 'active'
      and o.created_at >= now() - interval '30 days'
      and o.status not in ('cancelled', 'returned', 'return_requested')
    group by p.category_id
  ),
  review_stats as (
    select p.category_id,
           sum(r.rating)::numeric as rating_sum
    from public.product_reviews r
    join public.products p on p.id = r.product_id
    where p.status = 'active' and r.is_approved = true
    group by p.category_id
  )
  select rc.id,
         coalesce(ss.sales_quantity, 0) * 10
         + coalesce(rs.rating_sum, 0) * 2
         + coalesce(ps.product_count, 0) * 0.1
         + coalesce(extract(epoch from ps.latest_product_at), 0) / 10000000000000
  from root_categories rc
  left join product_stats ps on ps.category_id = rc.id
  left join sales_stats ss on ss.category_id = rc.id
  left join review_stats rs on rs.category_id = rc.id;
$function$;
