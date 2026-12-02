alter table public.merchant_applications
  add column if not exists category_ids uuid[] not null default '{}'::uuid[];

update public.merchant_applications
set category_ids = array[category_id]
where category_id is not null
  and coalesce(cardinality(category_ids), 0) = 0;
