update public.categories
set parent_id = null,
    name_ar = case
      when id = '286098b5-fe15-41f8-84c4-014d55e015ae' then 'ملابس داخلية ستاتي'
      when id = 'c80f8a18-0d63-4339-804d-e191aea12550' then 'ملابس داخلية رجالي'
      when id = 'bd30646b-448d-429d-9e7a-2928af37c9e1' then 'ملابس داخلية أطفال'
      else name_ar end,
    name_en = case
      when id = '286098b5-fe15-41f8-84c4-014d55e015ae' then 'Women Underwear'
      when id = 'c80f8a18-0d63-4339-804d-e191aea12550' then 'Men Underwear'
      when id = 'bd30646b-448d-429d-9e7a-2928af37c9e1' then 'Kids Underwear'
      else name_en end,
    slug = case
      when id = '286098b5-fe15-41f8-84c4-014d55e015ae' then 'women-underwear'
      when id = 'c80f8a18-0d63-4339-804d-e191aea12550' then 'men-underwear'
      when id = 'bd30646b-448d-429d-9e7a-2928af37c9e1' then 'kids-underwear'
      else slug end,
    sort_order = case
      when id = 'c80f8a18-0d63-4339-804d-e191aea12550' then 4
      when id = '286098b5-fe15-41f8-84c4-014d55e015ae' then 5
      when id = 'bd30646b-448d-429d-9e7a-2928af37c9e1' then 6
      else sort_order end,
    image_url = case
      when id = '286098b5-fe15-41f8-84c4-014d55e015ae' then 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=85'
      when id = 'c80f8a18-0d63-4339-804d-e191aea12550' then 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=700&q=85'
      when id = 'bd30646b-448d-429d-9e7a-2928af37c9e1' then 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=85'
      else image_url end
where id in ('286098b5-fe15-41f8-84c4-014d55e015ae','c80f8a18-0d63-4339-804d-e191aea12550','bd30646b-448d-429d-9e7a-2928af37c9e1');

update public.categories
set sort_order = case
  when slug = 'men' then 1
  when slug = 'women' then 2
  when slug = 'kids' then 3
  when slug = 'men-underwear' then 4
  when slug = 'women-underwear' then 5
  when slug = 'kids-underwear' then 6
  else sort_order + 3
end,
image_url = case
  when slug = 'women' then 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=85'
  when slug = 'men' then 'https://images.unsplash.com/photo-1506629905607-d9a3c3b7e6e5?auto=format&fit=crop&w=700&q=85'
  when slug = 'kids' then 'https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=700&q=85'
  when slug = 'shoes' then 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85'
  when slug = 'bags' then 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=85'
  when slug = 'accessories' then 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=700&q=85'
  else image_url end
where parent_id is null;
