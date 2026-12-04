create index if not exists buyer_order_delivery_codes_buyer_id_idx on public.buyer_order_delivery_codes(buyer_id);
create index if not exists cart_items_product_id_idx on public.cart_items(product_id);
create index if not exists courier_earnings_order_id_idx on public.courier_earnings(order_id);
create index if not exists settlement_requests_reviewed_by_idx on public.settlement_requests(reviewed_by);
