drop trigger if exists admin_audit_order_items on public.order_items;
create trigger admin_audit_order_items after insert or update or delete on public.order_items for each row execute function private.track_admin_activity();
drop trigger if exists admin_audit_product_reviews on public.product_reviews;
create trigger admin_audit_product_reviews after insert or update or delete on public.product_reviews for each row execute function private.track_admin_activity();
drop trigger if exists admin_audit_returns on public.returns;
create trigger admin_audit_returns after insert or update or delete on public.returns for each row execute function private.track_admin_activity();
drop trigger if exists admin_audit_merchant_discount_requests on public.merchant_discount_requests;
create trigger admin_audit_merchant_discount_requests after insert or update or delete on public.merchant_discount_requests for each row execute function private.track_admin_activity();
