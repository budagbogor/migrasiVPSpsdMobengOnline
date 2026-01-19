-- Fix handle_new_user to handle NIK conflict properly
-- Problem: ON CONFLICT (id) doesn't handle cases where NIK already exists

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_role public.app_role;
  v_nik text;
BEGIN
  -- Determine Role
  IF new.email = 'admin@mobeng.com' OR new.email = 'budagbogor@gmail.com' THEN
    v_role := 'admin';
  ELSE
    v_role := 'staff';
  END IF;

  -- Get NIK from metadata or generate from email
  v_nik := COALESCE(new.raw_user_meta_data ->> 'nik', split_part(new.email, '@', 1));

  -- 1. Insert into public.profiles
  INSERT INTO public.profiles (id, name, email, branch)
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data ->> 'name', new.email), 
    new.email,
    new.raw_user_meta_data ->> 'branch'
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    email = EXCLUDED.email,
    branch = EXCLUDED.branch;
  
  -- 2. Insert into public.user_roles (Source of Truth)
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, v_role)
  ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;
  
  -- 3. Insert into app_users with proper conflict handling
  -- First, check if this exact user already exists by ID
  IF EXISTS (SELECT 1 FROM public.app_users WHERE id = new.id) THEN
    -- Update existing record
    UPDATE public.app_users
    SET 
      nik = v_nik,
      name = COALESCE(new.raw_user_meta_data ->> 'name', new.email),
      email = new.email,
      role = v_role::text::public.user_role,
      branch = new.raw_user_meta_data ->> 'branch',
      updated_at = now()
    WHERE id = new.id;
  ELSE
    -- Check if NIK is already used by another user
    IF EXISTS (SELECT 1 FROM public.app_users WHERE nik = v_nik AND id != new.id) THEN
      -- Generate a unique NIK by appending timestamp
      v_nik := v_nik || '_' || to_char(now(), 'YYYYMMDDHH24MISS');
    END IF;
    
    -- Insert new record
    INSERT INTO public.app_users (id, nik, name, email, role, branch)
    VALUES (
      new.id, 
      v_nik, 
      COALESCE(new.raw_user_meta_data ->> 'name', new.email), 
      new.email, 
      v_role::text::public.user_role, 
      new.raw_user_meta_data ->> 'branch'
    );
  END IF;
    
  RETURN new;
EXCEPTION WHEN OTHERS THEN
  -- Log error but don't fail user creation
  RAISE WARNING 'handle_new_user error for user %: %', new.id, SQLERRM;
  RETURN new;
END;
$$;
