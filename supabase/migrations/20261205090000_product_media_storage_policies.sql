-- Public product images with merchant-scoped write access.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-media',
  'product-media',
  true,
  10485760,
  array['image/jpeg','image/png','image/webp','image/avif']
)
on conflict (id) do update
set public = true,
    file_size_limit = 10485760,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Product media public read" on storage.objects;
create policy "Product media public read"
on storage.objects for select
to public
using (bucket_id = 'product-media');

drop policy if exists "Merchants upload product media to own store" on storage.objects;
create policy "Merchants upload product media to own store"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'product-media'
  and exists (
    select 1
    from public.stores s
    where s.id::text = (storage.foldername(name))[1]
      and s.owner_id = (select auth.uid())
  )
);

drop policy if exists "Merchants update product media in own store" on storage.objects;
create policy "Merchants update product media in own store"
on storage.objects for update
to authenticated
using (
  bucket_id = 'product-media'
  and exists (
    select 1
    from public.stores s
    where s.id::text = (storage.foldername(name))[1]
      and s.owner_id = (select auth.uid())
  )
)
with check (
  bucket_id = 'product-media'
  and exists (
    select 1
    from public.stores s
    where s.id::text = (storage.foldername(name))[1]
      and s.owner_id = (select auth.uid())
  )
);

drop policy if exists "Merchants delete product media in own store" on storage.objects;
create policy "Merchants delete product media in own store"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'product-media'
  and exists (
    select 1
    from public.stores s
    where s.id::text = (storage.foldername(name))[1]
      and s.owner_id = (select auth.uid())
  )
);
