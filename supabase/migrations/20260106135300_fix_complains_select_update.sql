-- Migration to fix 403 Forbidden on complaints table by restoring standard policies
-- Purpose: Allow authenticated users to view, update, and delete tickets.

-- 1. Ensure policies for SELECT (View) exist
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON "public"."complaints";
CREATE POLICY "Enable read access for authenticated users"
ON "public"."complaints"
FOR SELECT
TO authenticated
USING (true);

-- 2. Ensure policies for UPDATE exist
-- Allowing authenticated users to update for now (similar to Insert fix)
DROP POLICY IF EXISTS "Enable update for authenticated users" ON "public"."complaints";
CREATE POLICY "Enable update for authenticated users"
ON "public"."complaints"
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- 3. Ensure policies for DELETE exist
-- Allowing authenticated users to delete for now
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON "public"."complaints";
CREATE POLICY "Enable delete for authenticated users"
ON "public"."complaints"
FOR DELETE
TO authenticated
USING (true);
