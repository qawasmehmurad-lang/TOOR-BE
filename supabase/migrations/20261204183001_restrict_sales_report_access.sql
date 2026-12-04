revoke all on function public.get_sales_report_daily(integer,uuid) from public, anon;
grant execute on function public.get_sales_report_daily(integer,uuid) to authenticated;
