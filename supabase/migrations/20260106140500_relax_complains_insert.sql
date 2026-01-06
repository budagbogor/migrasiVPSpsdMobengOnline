-- Migration to fix broken INSERT policy on complaints table
-- Purpose: The previous policy relied on a missing function 'has_role'. This replaces it with a simple authenticated check.

-- Drop the broken policy
DROP POLICY IF EXISTS "Enable insert for non-viewers" ON "public"."complaints";

-- Create a simple policy allowing any authenticated user to insert
-- We can refine this later to exclude 'viewer' once the helper function is properly established.
CREATE POLICY "Enable insert for authenticated users"
ON "public"."complaints"
FOR INSERT
TO authenticated
WITH CHECK (true);
