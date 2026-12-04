-- Split phone devices from phone accessories and add dedicated personal-care appliances.
begin;

update public.categories
set name_ar='الهواتف', name_en='Phones', slug='phones', sort_order=12
where id='4bd8d4ea-cf3f-4319-bcb8-eac5501c1d2c';

insert into public.categories (id,parent_id,name_ar,name_en,slug,image_url,sort_order,is_active)
values ('b48d4b63-9c57-4e4e-9d0c-8c5b7c1c4a01',null,'إكسسوارات الهواتف','Phone Accessories','phone-accessories','https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=900&q=85',15,true)
on conflict (id) do update set parent_id=excluded.parent_id,name_ar=excluded.name_ar,name_en=excluded.name_en,slug=excluded.slug,image_url=excluded.image_url,sort_order=excluded.sort_order,is_active=true;

update public.categories
set parent_id='b48d4b63-9c57-4e4e-9d0c-8c5b7c1c4a01'
where parent_id='4bd8d4ea-cf3f-4319-bcb8-eac5501c1d2c'
and id not in ('ff7eb35c-d6da-43bc-8fde-4e8509556061','6ac886b8-2eda-4866-808d-fe15004d13d8');

update public.categories
set parent_id=null,name_ar='أجهزة العناية الشخصية',name_en='Personal Care Devices',slug='personal-care-devices',sort_order=16
where id='f8cffaf5-20d2-487e-9be4-49bd62cfae4b';

insert into public.categories (parent_id,name_ar,name_en,slug,sort_order,is_active)
values
('f8cffaf5-20d2-487e-9be4-49bd62cfae4b','أجهزة العناية بالبشرة','Skin Care Devices','pcd-skin-care',1,true),
('f8cffaf5-20d2-487e-9be4-49bd62cfae4b','أجهزة العناية بالوجه','Facial Care Devices','pcd-face-care',2,true),
('f8cffaf5-20d2-487e-9be4-49bd62cfae4b','أجهزة تنظيف وتقشير الوجه','Facial Cleansing & Exfoliation','pcd-face-cleaning',3,true),
('f8cffaf5-20d2-487e-9be4-49bd62cfae4b','أجهزة العناية بالشعر','Hair Care Devices','pcd-hair-care',4,true),
('f8cffaf5-20d2-487e-9be4-49bd62cfae4b','أجهزة إزالة الشعر','Hair Removal Devices','pcd-hair-removal',5,true),
('f8cffaf5-20d2-487e-9be4-49bd62cfae4b','أجهزة العناية بالجسم','Body Care Devices','pcd-body-care',6,true),
('f8cffaf5-20d2-487e-9be4-49bd62cfae4b','أجهزة العناية بالفم والأسنان','Oral Care Devices','pcd-oral-care',7,true),
('f8cffaf5-20d2-487e-9be4-49bd62cfae4b','أجهزة المساج والاسترخاء','Massage & Relaxation Devices','pcd-massage',8,true);

update public.categories
set image_url='https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85'
where id='4d3cdca5-94b9-4019-92b6-f707f7833661';

commit;