begin;

-- Refresh the storefront category photography without changing product records.
update public.categories
set image_url = case
  when slug = 'women' then 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85'
  when slug = 'men' then 'https://images.unsplash.com/photo-1506629905607-d9a3c3b7e6e5?auto=format&fit=crop&w=900&q=85'
  when slug = 'kids' then 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85'
  when slug = 'shoes' then 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85'
  when slug = 'bags' then 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85'
  when slug = 'accessories' then 'https://images.pexels.com/photos/29579392/pexels-photo-29579392.jpeg?auto=compress&cs=tinysrgb&w=900'
  when slug in ('perfumes','fragrances') or name_ar ilike '%عطور%' then 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85'
  when slug in ('electronics','home-electronics') or name_ar ilike '%إلكترونيات%' then 'https://cdn.shopify.com/s/files/1/0695/4106/9046/files/luxury-kitchen-appliances-modern-high-end-kitchen-design.webp?v=1767804052'
  when slug = 'makeup' or name_ar ilike '%مكياج%' then 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=85'
  when slug = 'phones' or name_ar = 'الهواتف' then 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=85'
  when slug = 'phone-accessories' or name_ar = 'إكسسوارات الهواتف' then 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=85'
  when slug = 'personal-care-devices' or name_ar = 'أجهزة العناية الشخصية' then 'https://bellissimaitalia.co.uk/cdn/shop/files/bellissima-gemini-hair-dryer.jpg?v=1725541383'
  else image_url
end
where is_active = true;

-- Add the requested dedicated main clothing categories only when they do not already exist.
insert into public.categories (parent_id,name_ar,name_en,slug,image_url,sort_order,is_active)
select null,v.name_ar,v.name_en,v.slug,v.image_url,v.sort_order,true
from (values
 ('ملابس واسعة للنساء','Women Loose Clothing','loose-women','https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85',20),
 ('ملابس واسعة للرجال','Men Loose Clothing','loose-men','https://images.unsplash.com/photo-1506629905607-d9a3c3b7e6e5?auto=format&fit=crop&w=900&q=85',21),
 ('ملابس واسعة للأطفال','Kids Loose Clothing','loose-kids','https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85',22),
 ('ملابس صيفية للنساء','Women Summer Clothing','summer-women','https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85',23),
 ('ملابس صيفية للرجال','Men Summer Clothing','summer-men','https://images.unsplash.com/photo-1506629905607-d9a3c3b7e6e5?auto=format&fit=crop&w=900&q=85',24),
 ('ملابس صيفية للأطفال','Kids Summer Clothing','summer-kids','https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85',25),
 ('ملابس شتوية وربيعية للنساء','Women Winter & Spring Clothing','winter-spring-women','https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85',26),
 ('ملابس شتوية وربيعية للرجال','Men Winter & Spring Clothing','winter-spring-men','https://images.unsplash.com/photo-1506629905607-d9a3c3b7e6e5?auto=format&fit=crop&w=900&q=85',27),
 ('ملابس شتوية وربيعية للأطفال','Kids Winter & Spring Clothing','winter-spring-kids','https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85',28),
 ('ملابس ستوكات بالة للرجال','Men Bales & Stock Clothing','bales-men','https://images.unsplash.com/photo-1506629905607-d9a3c3b7e6e5?auto=format&fit=crop&w=900&q=85',29),
 ('ملابس ستوكات بالة للنساء','Women Bales & Stock Clothing','bales-women','https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85',30),
 ('ملابس ستوكات بالة للأطفال','Kids Bales & Stock Clothing','bales-kids','https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85',31)
) as v(name_ar,name_en,slug,image_url,sort_order)
where not exists (select 1 from public.categories c where c.slug=v.slug);

-- Add seasonal footwear and modest-fashion subcategories under their existing parent categories.
insert into public.categories (parent_id,name_ar,name_en,slug,image_url,sort_order,is_active)
select parent.id,v.name_ar,v.name_en,v.slug,v.image_url,v.sort_order,true
from (values
 ('shoes','أحذية شتوية وربيعية للنساء','Women Winter & Spring Shoes','shoes-winter-spring-women','https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=85',20),
 ('shoes','أحذية شتوية وربيعية للرجال','Men Winter & Spring Shoes','shoes-winter-spring-men','https://images.unsplash.com/photo-1614252369475-531936a6d6e5?auto=format&fit=crop&w=900&q=85',21),
 ('shoes','أحذية شتوية وربيعية للأطفال','Kids Winter & Spring Shoes','shoes-winter-spring-kids','https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=900&q=85',22),
 ('women','شالات شتوية للمحجبات','Winter Hijab Shawls','hijab-shawls-winter','https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=900&q=85',20),
 ('women','شالات صيفية للمحجبات','Summer Hijab Shawls','hijab-shawls-summer','https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',21),
 ('women','جلباب صيفي للمحجبات','Summer Jilbab','jilbab-summer','https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85',22),
 ('women','جلباب شتوي للمحجبات','Winter Jilbab','jilbab-winter','https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=900&q=85',23),
 ('women','فساتين أعراس للمحجبات','Modest Wedding Dresses','wedding-dresses-modest','https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=900&q=85',24),
 ('women','فساتين أعراس','Wedding Dresses','wedding-dresses','https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=900&q=85',25)
) as v(parent_slug,name_ar,name_en,slug,image_url,sort_order)
join public.categories parent on parent.slug=v.parent_slug and parent.parent_id is null
where not exists (select 1 from public.categories c where c.slug=v.slug);

commit;