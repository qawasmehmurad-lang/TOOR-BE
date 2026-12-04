create index if not exists account_change_requests_user_created_idx
  on public.account_change_requests(user_id,created_at desc);
create index if not exists account_change_requests_status_created_idx
  on public.account_change_requests(status,created_at desc);
create index if not exists account_change_requests_reviewed_by_idx
  on public.account_change_requests(reviewed_by);
