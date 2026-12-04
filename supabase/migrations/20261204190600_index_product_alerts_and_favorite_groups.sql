create index if not exists product_alert_subscriptions_product_idx on public.product_alert_subscriptions(product_id);
create index if not exists favorite_group_items_user_idx on public.favorite_group_items(user_id);
create index if not exists favorite_group_items_product_idx on public.favorite_group_items(product_id);
create index if not exists notifications_user_created_idx on public.notifications(user_id,created_at desc);
create index if not exists admin_activity_log_entity_idx on public.admin_activity_log(entity_type,entity_id,created_at desc);
