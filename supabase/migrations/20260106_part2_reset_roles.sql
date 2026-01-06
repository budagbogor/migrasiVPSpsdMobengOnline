-- PART 2: RESET ROLES & SYNC
-- Run this script SECOND (After Part 1).

-- 1. Drop potentially conflicting triggers first
DROP TRIGGER IF EXISTS on_user_role_change ON public.user_roles;

-- 2. Reset Roles (DO block safely)
DO $$
BEGIN
  -- A. Reset NON-ADMINS to 'staff' in user_roles (Source of Truth)
  -- Note: we treat user_roles.role as 'app_role' enum
  UPDATE public.user_roles
  SET role = 'staff'::public.app_role
  WHERE role::text NOT IN ('admin')
  AND user_id IN (
    SELECT id FROM auth.users 
    WHERE email NOT IN ('admin@mobeng.com', 'budagbogor@gmail.com')
  );

  -- B. Ensure Admins are 'admin'
  UPDATE public.user_roles
  SET role = 'admin'::public.app_role
  WHERE user_id IN (
    SELECT id FROM auth.users 
    WHERE email IN ('admin@mobeng.com', 'budagbogor@gmail.com')
  );

  -- C. Sync app_users strictly
  -- Note: app_users.role is 'user_role' enum
  UPDATE public.app_users a
  SET role = u.role::text::public.user_role
  FROM public.user_roles u
  WHERE a.id = u.user_id
  AND a.role IS DISTINCT FROM u.role::text::public.user_role;
  
  RAISE NOTICE 'Roles have been reset and synced.';
END $$;

-- 3. Re-create the Sync Function and Trigger
CREATE OR REPLACE FUNCTION public.sync_user_role_to_app_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
DECLARE
    v_role_text text;
    v_user_role public.user_role;
BEGIN
  v_role_text := NEW.role::text;
  
  -- Safety Mapping
  IF v_role_text = 'technician' THEN v_role_text := 'tech_support'; END IF;

  -- Try cast to user_role
  BEGIN
    v_user_role := v_role_text::public.user_role;
  EXCEPTION WHEN OTHERS THEN
    v_user_role := 'staff'::public.user_role;
  END;

  UPDATE public.app_users
  SET role = v_user_role
  WHERE id = NEW.user_id
  AND role IS DISTINCT FROM v_user_role;
  
  RETURN NEW;
END;
$func$;

CREATE TRIGGER on_user_role_change
  AFTER INSERT OR UPDATE OF role ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.sync_user_role_to_app_user();
