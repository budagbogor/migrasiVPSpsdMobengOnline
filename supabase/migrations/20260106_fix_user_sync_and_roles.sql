-- Fix User Role Sync & Defaults
-- Consolidated script to avoid parser errors

-- 1. Create a function to sync changes from user_roles -> app_users (Reverse Sync)
CREATE OR REPLACE FUNCTION public.sync_user_role_to_app_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_role_text text;
BEGIN
  v_role_text := NEW.role::text;
  
  -- Handle mapping
  IF v_role_text = 'technician' THEN
    v_role_text := 'tech_support';
  END IF;

  -- Update app_users if exists
  UPDATE public.app_users
  SET role = v_role_text::public.user_role
  WHERE id = NEW.user_id
  AND role IS DISTINCT FROM v_role_text::public.user_role;
  
  RETURN NEW;
END;
$$;

-- 2. Create Trigger on user_roles
DROP TRIGGER IF EXISTS on_user_role_change ON public.user_roles;
CREATE TRIGGER on_user_role_change
  AFTER INSERT OR UPDATE OF role ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.sync_user_role_to_app_user();

-- 3. Redefine handle_new_user
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_role public.app_role;
BEGIN
  -- Determine Role
  IF new.email = 'admin@mobeng.com' OR new.email = 'budagbogor@gmail.com' THEN
    v_role := 'admin';
  ELSE
    v_role := 'staff';
  END IF;

  -- 1. Insert into public.profiles
  INSERT INTO public.profiles (id, name, email, branch)
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data ->> 'name', new.email), 
    new.email,
    new.raw_user_meta_data ->> 'branch'
  )
  ON CONFLICT (id) DO NOTHING;
  
  -- 2. Insert into public.user_roles (Source of Truth)
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, v_role)
  ON CONFLICT (user_id, role) DO UPDATE SET role = EXCLUDED.role;
  
  -- 3. Explicitly insert into app_users
  INSERT INTO public.app_users (id, nik, name, email, role, branch)
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data ->> 'nik', split_part(new.email, '@', 1)), 
    COALESCE(new.raw_user_meta_data ->> 'name', new.email), 
    new.email, 
    v_role::text::public.user_role, 
    new.raw_user_meta_data ->> 'branch'
  )
  ON CONFLICT (id) DO UPDATE SET
    role = EXCLUDED.role;
    
  RETURN new;
END;
$$;

-- 4. CLEANUP AND SYNC
-- Single anonymous block to handle everything
DO $$
DECLARE
  r RECORD;
  v_role_text text;
BEGIN
  -- A. Fix invalid 'technician' roles in user_roles first
  BEGIN
    UPDATE public.user_roles 
    SET role = 'tech_support' 
    WHERE role::text = 'technician';
  EXCEPTION WHEN OTHERS THEN 
    NULL; -- Ignore validation error if column type mismatch, though casting usually works
  END;

  -- B. Sync app_users loop
  FOR r IN SELECT user_id, role FROM public.user_roles LOOP
    v_role_text := r.role::text;
    
    -- Safety Mapping
    IF v_role_text = 'technician' THEN
        v_role_text := 'tech_support';
    END IF;

    -- Update with error handling for each row
    BEGIN
        UPDATE public.app_users
        SET role = v_role_text::public.user_role
        WHERE id = r.user_id 
        AND role IS DISTINCT FROM v_role_text::public.user_role;
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Skipping sync for user % due to error', r.user_id;
    END;
  END LOOP;
  
  RAISE NOTICE 'Sync completed';
END;
$$ LANGUAGE plpgsql;
