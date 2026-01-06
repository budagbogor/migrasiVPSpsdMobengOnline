-- REPOPULATE APP_USERS & FIX VISIBILITY
-- Run this to fix "No users found" even when you are Admin.

-- 1. Ensure RLS Policies allow Admins to see
DROP POLICY IF EXISTS "Admins can view app_users" ON public.app_users;
CREATE POLICY "Admins can view app_users" ON public.app_users
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 2. Repopulate app_users from auth.users + user_roles
DO $$
DECLARE
  r RECORD;
  v_role_text text;
  v_app_role public.user_role;
BEGIN
  FOR r IN SELECT * FROM auth.users LOOP
    
    -- Get role from user_roles (System of Record)
    SELECT role::text INTO v_role_text 
    FROM public.user_roles 
    WHERE user_id = r.id;

    -- Default to staff if no role found
    IF v_role_text IS NULL THEN
      v_role_text := 'staff';
    END IF;

    -- Map technician -> tech_support just in case
    IF v_role_text = 'technician' THEN 
      v_role_text := 'tech_support'; 
    END IF;

    -- Cast to correct enum
    BEGIN
      v_app_role := v_role_text::public.user_role;
    EXCEPTION WHEN OTHERS THEN
      v_app_role := 'staff'::public.user_role;
    END;

    -- Insert or Update app_users
    INSERT INTO public.app_users (id, nik, name, email, role, branch)
    VALUES (
      r.id,
      COALESCE(r.raw_user_meta_data->>'nik', split_part(r.email, '@', 1)),
      COALESCE(r.raw_user_meta_data->>'name', r.email),
      r.email,
      v_app_role,
      r.raw_user_meta_data->>'branch'
    )
    ON CONFLICT (id) DO UPDATE SET
      email = EXCLUDED.email,
      role = EXCLUDED.role,
      name = EXCLUDED.name,
      branch = EXCLUDED.branch;
      
  END LOOP;
  
  RAISE NOTICE 'Repopulation complete. Users should now appear in the list.';
END $$;
