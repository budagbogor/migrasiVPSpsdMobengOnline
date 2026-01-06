-- Migration to fix RLS policy for complaints table
-- Purpose: Allow authenticated users to create tickets, EXCEPT those with 'viewer' role.

-- 0. Ensure 'viewer' role exists in the app_role enum
-- We wrap this in a DO block to suppress errors if it exists (though "IF NOT EXISTS" handles that usually)
-- "no-transaction" implies this might need to be run separately if migration runners use transactions.
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'viewer';

-- 1. Drop existing restrictive policies to avoid conflicts
DROP POLICY IF EXISTS "Staff can create complaints" ON "public"."complaints";
DROP POLICY IF EXISTS "Enable insert for authenticated" ON "public"."complaints"; 

-- 2. Create the new policy
CREATE POLICY "Enable insert for non-viewers" 
ON "public"."complaints"
FOR INSERT 
TO authenticated 
WITH CHECK (
  -- Check if user roles does NOT contain 'viewer'
  -- Usage of casting to text to verify if needed, but has_role expects enum.
  -- Since we ensured 'viewer' exists above, this is safe.
  NOT public.has_role(auth.uid(), 'viewer'::public.app_role)
);
