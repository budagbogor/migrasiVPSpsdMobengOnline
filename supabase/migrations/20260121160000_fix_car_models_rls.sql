-- Fix RLS policies for car_models table
-- Issue: 403 Forbidden when trying to INSERT car models

-- Ensure RLS is enabled
ALTER TABLE public.car_models ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies
DROP POLICY IF EXISTS "Allow insert for authenticated non-viewer" ON public.car_models;
DROP POLICY IF EXISTS "Allow select for authenticated" ON public.car_models;
DROP POLICY IF EXISTS "Anyone can view car models" ON public.car_models;

-- Policy SELECT: authenticated users can view all car models
CREATE POLICY "Allow select for authenticated" ON public.car_models
FOR SELECT USING (auth.uid() IS NOT NULL);

-- Policy INSERT: authenticated non-viewer users can add car models
CREATE POLICY "Allow insert for authenticated non-viewer" ON public.car_models
FOR INSERT WITH CHECK (
  auth.uid() IS NOT NULL AND
  NOT has_role(auth.uid(), 'viewer'::app_role)
);
