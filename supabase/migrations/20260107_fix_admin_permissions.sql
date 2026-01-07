-- Fix Admin Permissions and Role Management
-- User reported inability to promote users to 'admin'.
-- Also adding 'customer_service' role to database enums.

-- 1. ADD MISSING ROLE TO ENUMS
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'customer_service';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'customer_service';

-- 2. SECURE & FIX has_role FUNCTION
-- Re-creating it to ensure it avoids infinite recursion and works correctly
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
$$;

-- 3. RESET RLS POLICIES ON user_roles
-- The key fix: Ensure Admins have full access to this table without weird recursion issues.

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;

-- Create Clean Policies
-- A. View: Users see their own, Admins see all
CREATE POLICY "Users can view their own roles" 
ON public.user_roles
FOR SELECT 
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admins can view all roles" 
ON public.user_roles
FOR SELECT 
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin')
);

-- B. Insert/Update/Delete: Admins ONLY
CREATE POLICY "Admins can manage roles" 
ON public.user_roles
FOR ALL 
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin')
)
WITH CHECK (
  public.has_role(auth.uid(), 'admin')
);

-- 4. EMERGENCY ADMIN RESTORATION
-- Ensure the main admin accounts are definitely set to 'admin' in user_roles
-- This prevents lockout if previous policies caused data sync issues.

DO $$
DECLARE
  v_admin_email text := 'admin@mobeng.com';
  v_owner_email text := 'budagbogor@gmail.com';
  v_user_id uuid;
BEGIN
  -- Fix Admin 1
  SELECT id INTO v_user_id FROM auth.users WHERE email = v_admin_email;
  IF v_user_id IS NOT NULL THEN
    -- Check if role already exists, if not insert
    IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = v_user_id AND role = 'admin') THEN
        INSERT INTO public.user_roles (user_id, role) VALUES (v_user_id, 'admin');
    END IF;
    
    -- Ensure only 'admin' role exists for this user (cleanup others)
    DELETE FROM public.user_roles WHERE user_id = v_user_id AND role != 'admin';
  END IF;

  -- Fix Owner
  SELECT id INTO v_user_id FROM auth.users WHERE email = v_owner_email;
  IF v_user_id IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = v_user_id AND role = 'admin') THEN
        INSERT INTO public.user_roles (user_id, role) VALUES (v_user_id, 'admin');
    END IF;
    
    DELETE FROM public.user_roles WHERE user_id = v_user_id AND role != 'admin';
  END IF;

END $$;
