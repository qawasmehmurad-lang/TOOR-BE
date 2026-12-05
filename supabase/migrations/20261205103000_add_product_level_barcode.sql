-- Add a barcode for simple products that do not use product variants.
-- Existing product and variant records are left unchanged.
alter table public.products
  add column if not exists barcode text;

create unique index if not exists products_barcode_normalized_unique_idx
  on public.products (lower(btrim(barcode)))
  where barcode is not null and btrim(barcode) <> '';

comment on column public.products.barcode is
  'Optional merchant barcode for a simple product without variants.';
