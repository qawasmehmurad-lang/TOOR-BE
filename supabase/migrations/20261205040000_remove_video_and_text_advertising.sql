-- Remove the retired homepage video and text advertisement systems.
-- Keep public.ad_banners intact: image advertisements remain supported.
delete from public.notifications
where kind = 'text_ad';

delete from public.platform_settings
where key = 'home_text_ads';

drop table if exists public.ad_video_settings cascade;
