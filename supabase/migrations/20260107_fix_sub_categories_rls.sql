-- Fix RLS policies for sub_categories (Admin Only)
-- User reported 403 Forbidden when creating sub_categories
-- Requirement: Ensure Admin can input, but Staff/Tech cannot.

-- 1. Drop existing policies to ensure clean slate
DROP POLICY IF EXISTS "Admins can insert sub_categories" ON public.sub_categories;
DROP POLICY IF EXISTS "Authorized users can insert sub_categories" ON public.sub_categories; -- dropping the previous attempt if it was applied

-- 2. Create strict Admin-only INSERT policy
CREATE POLICY "Admins can insert sub_categories"
ON public.sub_categories
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin') 
);

-- 3. Ensure Admin can Update/Delete as well
DROP POLICY IF EXISTS "Admins can update sub_categories" ON public.sub_categories;
CREATE POLICY "Admins can update sub_categories"
ON public.sub_categories
FOR UPDATE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin')
);

DROP POLICY IF EXISTS "Admins can delete sub_categories" ON public.sub_categories;
CREATE POLICY "Admins can delete sub_categories"
ON public.sub_categories
FOR DELETE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin')
);

-- 4. Ensure everyone can VIEW (already exists, but good to double check)
DROP POLICY IF EXISTS "Anyone can view sub_categories" ON public.sub_categories;
CREATE POLICY "Anyone can view sub_categories"
ON public.sub_categories
FOR SELECT
TO authenticated
USING (true);
