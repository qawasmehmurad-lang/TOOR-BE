alter table public.cart_items
  add column if not exists variant_id uuid
  references public.product_variants(id) on delete set null;

alter table public.cart_items
  drop constraint if exists cart_items_user_product_key;

create unique index if not exists cart_items_user_product_no_variant_key
  on public.cart_items(user_id, product_id)
  where variant_id is null;

create unique index if not exists cart_items_user_product_variant_key
  on public.cart_items(user_id, product_id, variant_id)
  where variant_id is not null;

create index if not exists cart_items_variant_id_idx
  on public.cart_items(variant_id)
  where variant_id is not null;
