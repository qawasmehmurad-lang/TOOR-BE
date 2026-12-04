create or replace function private.track_product_changes_and_alerts()
returns trigger language plpgsql security definer set search_path=''
as $$
declare v_actor uuid:=auth.uid(); v_role text; v_price_changed boolean:=false; v_stock_changed boolean:=false; v_low_stock_changed boolean:=false;
begin
 select p.role::text into v_role from public.profiles p where p.id=v_actor;
 v_price_changed:=new.price_jod<old.price_jod; v_stock_changed:=old.stock_quantity<=0 and new.stock_quantity>0; v_low_stock_changed:=old.stock_quantity>5 and new.stock_quantity between 1 and 5;
 insert into public.product_change_log(product_id,store_id,actor_id,actor_role,change_type,before_data,after_data)
 values(new.id,new.store_id,v_actor,v_role,case when new.status is distinct from old.status then 'status' when new.price_jod is distinct from old.price_jod then 'price' when new.stock_quantity is distinct from old.stock_quantity then 'stock' else 'details' end,
 jsonb_build_object('name',old.name,'price_jod',old.price_jod,'stock_quantity',old.stock_quantity,'status',old.status,'description',old.description,'category_id',old.category_id),
 jsonb_build_object('name',new.name,'price_jod',new.price_jod,'stock_quantity',new.stock_quantity,'status',new.status,'description',new.description,'category_id',new.category_id));
 if coalesce(v_role,'')='admin' then insert into public.admin_activity_log(admin_id,action,entity_type,entity_id,details) values(v_actor,'update_product','product',new.id,jsonb_build_object('before_status',old.status,'after_status',new.status,'before_price',old.price_jod,'after_price',new.price_jod)); end if;
 if v_price_changed then
  insert into public.notifications(user_id,title,body,kind,data)
  select a.user_id,'انخفض سعر منتج تتابعه',new.name||' أصبح بسعر '||new.price_jod||' د.أ','product_price_drop',jsonb_build_object('product_id',new.id,'destination','product') from public.product_alert_subscriptions a where a.product_id=new.id and a.notify_price_drop and (a.target_price_jod is null or new.price_jod<=a.target_price_jod)
  union select f.user_id,'انخفض سعر منتج في مفضلتك',new.name||' أصبح بسعر '||new.price_jod||' د.أ','favorite_price_drop',jsonb_build_object('product_id',new.id,'destination','product') from public.favorites f where f.product_id=new.id;
 end if;
 if v_stock_changed then
  insert into public.notifications(user_id,title,body,kind,data)
  select a.user_id,'عاد المنتج إلى المخزون',new.name||' متوفر الآن من جديد','product_back_in_stock',jsonb_build_object('product_id',new.id,'destination','product') from public.product_alert_subscriptions a where a.product_id=new.id and a.notify_back_in_stock
  union select f.user_id,'عاد منتج من مفضلتك إلى المخزون',new.name||' متوفر الآن من جديد','favorite_back_in_stock',jsonb_build_object('product_id',new.id,'destination','product') from public.favorites f where f.product_id=new.id;
 elsif v_low_stock_changed then
  insert into public.notifications(user_id,title,body,kind,data)
  select a.user_id,'اقترب نفاد المنتج الذي تتابعه',new.name||' لم يتبق منه سوى '||new.stock_quantity||' قطع','product_low_stock',jsonb_build_object('product_id',new.id,'destination','product') from public.product_alert_subscriptions a where a.product_id=new.id and a.notify_back_in_stock
  union select f.user_id,'اقترب نفاد منتج في مفضلتك',new.name||' لم يتبق منه سوى '||new.stock_quantity||' قطع','favorite_low_stock',jsonb_build_object('product_id',new.id,'destination','product') from public.favorites f where f.product_id=new.id;
 end if;
 return new;
end $$;