-- EMERGENCY PROMOTE TO ADMIN
-- Replace 'YOUR_EMAIL_HERE' with the email address you are currently logged in with.

DO $$
DECLARE
  target_email text := 'YOUR_EMAIL_HERE'; -- <--- CHANGE THIS
  v_user_id uuid;
BEGIN
  -- 1. Find the user
  SELECT id INTO v_user_id FROM auth.users WHERE email = target_email;
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User with email % not found', target_email;
  END IF;

  -- 2. Update user_roles (System Permission)
  UPDATE public.user_roles
  SET role = 'admin'::public.app_role
  WHERE user_id = v_user_id;

  -- If no row existed, insert it
  IF NOT FOUND THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (v_user_id, 'admin'::public.app_role);
  END IF;

  -- 3. Update app_users (UI Display)
  UPDATE public.app_users
  SET role = 'admin'::public.user_role
  WHERE id = v_user_id;

  RAISE NOTICE 'User % has been promoted to ADMIN.', target_email;
END $$;
