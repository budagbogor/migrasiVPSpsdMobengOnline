-- RLS FIX SCRIPT
-- Copy and run this in your Supabase Dashboard > SQL Editor

-- 1. FIX INSERT (Allow all authenticated users to create tickets)
DROP POLICY IF EXISTS "Enable insert for non-viewers" ON "public"."complaints";
DROP POLICY IF EXISTS "Staff can create complaints" ON "public"."complaints";
DROP POLICY IF EXISTS "Enable insert for authenticated" ON "public"."complaints";

CREATE POLICY "Enable insert for authenticated users"
ON "public"."complaints"
FOR INSERT
TO authenticated
WITH CHECK (true);

-- 2. FIX SELECT (Allow all authenticated users to view tickets)
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON "public"."complaints";
CREATE POLICY "Enable read access for authenticated users"
ON "public"."complaints"
FOR SELECT
TO authenticated
USING (true);

-- 3. FIX UPDATE (Allow all authenticated users to update tickets)
DROP POLICY IF EXISTS "Enable update for authenticated users" ON "public"."complaints";
CREATE POLICY "Enable update for authenticated users"
ON "public"."complaints"
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- 4. FIX DELETE (Allow all authenticated users to delete tickets)
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON "public"."complaints";
CREATE POLICY "Enable delete for authenticated users"
ON "public"."complaints"
FOR DELETE
TO authenticated
USING (true);
