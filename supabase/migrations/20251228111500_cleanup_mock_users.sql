-- Remove hardcoded mock users from the initial seed
-- These users were added with specific NIKs in 20251205011911_a87611ba-886c-4961-b898-4e6bde3107d8.sql

DELETE FROM public.app_users 
WHERE nik IN ('160201011', '160201012', '160201013', '160201014');

-- Optional: Ensure admin@mobeng.com is still handled correctly by sync script.
-- The sync script (20251214000004_sync_users.sql) manages real auth users.
