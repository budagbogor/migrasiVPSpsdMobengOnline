-- CHECK AND PROMOTE SCRIPT
DO $$
DECLARE
  target_email text := 'hendrawan@mobeng.co.id';
  v_user_id uuid;
BEGIN
  -- 1. Check if user exists
  SELECT id INTO v_user_id FROM auth.users WHERE email = target_email;
  
  IF v_user_id IS NOT NULL THEN
    -- User exists, update role to admin
    RAISE NOTICE 'User % found. Promoting to ADMIN...', target_email;
    
    -- Update user_roles
    UPDATE public.user_roles 
    SET role = 'admin' 
    WHERE user_id = v_user_id;
    
    IF NOT FOUND THEN
      INSERT INTO public.user_roles (user_id, role) VALUES (v_user_id, 'admin');
    END IF;

    -- Update app_users
    UPDATE public.app_users 
    SET role = 'admin' 
    WHERE id = v_user_id;
    
    RAISE NOTICE 'Success: User % is now an Admin.', target_email;
  ELSE
    RAISE NOTICE 'User % does NOT exist in the database.', target_email;
    RAISE NOTICE 'Please create this user first (via App or Supabase Dashboard) then run this script again.';
  END IF;
END $$;
