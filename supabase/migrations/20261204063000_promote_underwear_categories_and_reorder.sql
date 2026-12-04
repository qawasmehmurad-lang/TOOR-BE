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
      when id = '286098b5-fe15-41f8-84c4-014d55e015ae' then 'https://images.puma.com/image/upload/f_auto%2Cq_auto%2Cb_rgb%3Afafafa%2Cw_600%2Ch_600/global/935024/23/mod01/fnd/EEA/fmt/png/Seamless-Hipster-Women-%282-Pack%29'
      when id = 'c80f8a18-0d63-4339-804d-e191aea12550' then 'https://www.citythreads.com/cdn/shop/files/MUBBO-CH_03_600x.jpg?v=1771962221'
      when id = 'bd30646b-448d-429d-9e7a-2928af37c9e1' then 'https://www.qforquinn.com/cdn/shop/files/BMLE4-PackLucaBoxerBriefs.jpg?v=1739389616&width=1000'
      else image_url end
where id in ('286098b5-fe15-41f8-84c4-014d55e015ae','c80f8a18-0d63-4339-804d-e191aea12550','bd30646b-448d-429d-9e7a-2928af37c9e1');

update public.categories set name_ar = 'ستاتي' where slug = 'women';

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
  when slug = 'women' then 'https://www.jcrew.com/s7-img-facade/CS510_BK0001_m?crop=0%2C0%2C1560%2C0&hei=1950'
  when slug = 'men' then 'https://mediterraneancosmos.gr/uploads/files/shopping/category/Men/mediterranean-cosmos-andrika-jeans.jpg'
  when slug = 'kids' then 'https://media.idkids.fr/media/content/cms/FR/Homepage/PE19/S09_MajOptimismBasicsV2/images/maj.jpg'
  when slug = 'shoes' then 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85'
  when slug = 'bags' then 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=85'
  when slug = 'accessories' then 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=700&q=85'
  when slug = 'beauty' then 'https://static.wixstatic.com/media/69bd83_0bf589317cfd4f1fb710ab94ec2a6cd0~mv2.png/v1/fill/w_980%2Ch_980%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/69bd83_0bf589317cfd4f1fb710ab94ec2a6cd0~mv2.png'
  when slug = 'perfumes' then 'https://articles.mthqf.com/wp-content/uploads/2025/02/1707929387.png'
  when slug = 'phones' then 'https://www.mobime.ru/upload/1752836473.jpeg'
  when slug = 'electronics' then 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85'
  when slug = 'home' then 'https://static.athome.com/images/w_600%2Ch_600%2Cc_pad%2Cf_auto%2Cfl_lossy%2Cq_auto/v1713970939/p/124388469_E2/providence-rogan-accent-chair-taupe.jpg'
  else image_url end
where parent_id is null;
