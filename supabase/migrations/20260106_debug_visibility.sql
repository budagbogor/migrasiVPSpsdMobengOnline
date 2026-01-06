-- DEBUG VISIBILITY SCRIPT
-- Run this to check if RLS is hiding the data or if the data is missing.

-- 1. Count rows in app_users (Check the Messages/Results tab in Supabase)
DO $$
DECLARE
  v_count integer;
BEGIN
  SELECT COUNT(*) INTO v_count FROM public.app_users;
  RAISE NOTICE 'Total rows in app_users: %', v_count;
  
  IF v_count = 0 THEN
    RAISE NOTICE 'WARNING: app_users table is EMPTY. Please run 20260106_repopulate_app_users.sql again.';
  END IF;
END $$;

-- 2. Force-Open Visibility (TEMPORARY FIX)
DROP POLICY IF EXISTS "Anyone can view users" ON public.app_users;
DROP POLICY IF EXISTS "Admins can view app_users" ON public.app_users;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.app_users;

-- Allow ALL authenticated users to SELECT
CREATE POLICY "Debug: Allow All Authenticated" 
ON public.app_users
FOR SELECT 
TO authenticated 
USING (true);

-- 3. Confirm Success
DO $$
BEGIN
  RAISE NOTICE 'RLS Policy updated: All authenticated users can now view app_users.';
END $$;
