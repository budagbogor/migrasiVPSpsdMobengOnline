-- COMPREHENSIVE REPAIR SCRIPT
-- 1. Ensure Enums have correct values (Execute these outside of transaction if possible, but usually safe in dashboard)
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'staff';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'admin';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'tech_support';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'psd';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'viewer';

ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'staff';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'admin';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'tech_support';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'psd';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'viewer';

-- 2. Drop Trigger temporarily to prevent interference during mass update
DROP TRIGGER IF EXISTS on_user_role_change ON public.user_roles;

-- 3. Perform Mass Update (Reset to Staff)
DO $$
BEGIN
  -- A. Reset NON-ADMINs to 'staff' in user_roles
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
  UPDATE public.app_users a
  SET role = u.role::text::public.user_role
  FROM public.user_roles u
  WHERE a.id = u.user_id
  AND a.role IS DISTINCT FROM u.role::text::public.user_role;
  
  RAISE NOTICE 'Roles have been reset and synced.';
END $$;

-- 4. Re-create the Sync Function and Trigger (Robust Version)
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

  -- Try cast
  BEGIN
    v_user_role := v_role_text::public.user_role;
  EXCEPTION WHEN OTHERS THEN
    -- Fallback to staff if invalid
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
