-- Extend the existing product catalog without replacing or rewriting legacy product data.
-- Optional fields remain nullable so existing products and integrations keep working.
alter table public.products
  add column if not exists merchant_metadata jsonb not null default '{}'::jsonb;

alter table public.product_variants
  add column if not exists color_hex text,
  add column if not exists barcode text,
  add column if not exists price_override_jod numeric(10,2);

alter table public.product_variants
  drop constraint if exists product_variants_color_hex_format_check,
  add constraint product_variants_color_hex_format_check
    check (color_hex is null or color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  drop constraint if exists product_variants_price_override_positive_check,
  add constraint product_variants_price_override_positive_check
    check (price_override_jod is null or price_override_jod > 0);

alter table public.products
  drop constraint if exists products_merchant_metadata_object_check,
  add constraint products_merchant_metadata_object_check
    check (jsonb_typeof(merchant_metadata) = 'object');

create index if not exists product_variants_barcode_idx
  on public.product_variants(barcode)
  where barcode is not null and barcode <> '';

comment on column public.products.merchant_metadata is
  'Optional structured merchant-entered product details, size guide, fit, material, origin and shipping attributes.';

comment on column public.product_variants.color_hex is
  'Optional six-digit HEX swatch color for this variant.';
comment on column public.product_variants.barcode is
  'Optional merchant barcode for this variant.';
comment on column public.product_variants.price_override_jod is
  'Optional variant-specific price; null uses the parent product price.';
