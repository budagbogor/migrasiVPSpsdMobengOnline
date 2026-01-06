-- SECURE RLS SCRIPT
-- Run this to remove the "Debug" policy and restore strict security.

-- 1. Remove Debug Policy
DROP POLICY IF EXISTS "Debug: Allow All Authenticated" ON public.app_users;

-- 2. Restore Admin-Only Access
-- Only users with 'admin' role can view the user list
DROP POLICY IF EXISTS "Admins can view app_users" ON public.app_users;
CREATE POLICY "Admins can view app_users" ON public.app_users
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
  );

-- 3. Allow users to see THEIR OWN profile (optional but good practice)
DROP POLICY IF EXISTS "Users can view own profile" ON public.app_users;
CREATE POLICY "Users can view own profile" ON public.app_users
  FOR SELECT TO authenticated
  USING (
    auth.uid() = id
  );

-- 4. Confirmation Message
DO $$
BEGIN
  RAISE NOTICE 'Security restored: Only Admins can view the full user list.';
END $$;
