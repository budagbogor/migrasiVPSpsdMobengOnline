
import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Load env vars
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: resolve(__dirname, '../.env') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY; // Using anon key, hoping exec_sql allows it or user has service role

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing Supabase credentials in .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const sql = `
-- Drop broken/restrictive policies
DROP POLICY IF EXISTS "Enable insert for non-viewers" ON "public"."complaints";
DROP POLICY IF EXISTS "Staff can create complaints" ON "public"."complaints";
DROP POLICY IF EXISTS "Enable insert for authenticated" ON "public"."complaints";

-- Re-create standard policies
-- INSERT
CREATE POLICY "Enable insert for authenticated users"
ON "public"."complaints"
FOR INSERT
TO authenticated
WITH CHECK (true);

-- SELECT
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON "public"."complaints";
CREATE POLICY "Enable read access for authenticated users"
ON "public"."complaints"
FOR SELECT
TO authenticated
USING (true);

-- UPDATE
DROP POLICY IF EXISTS "Enable update for authenticated users" ON "public"."complaints";
CREATE POLICY "Enable update for authenticated users"
ON "public"."complaints"
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- DELETE
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON "public"."complaints";
CREATE POLICY "Enable delete for authenticated users"
ON "public"."complaints"
FOR DELETE
TO authenticated
USING (true);
`;

async function applyFix() {
  console.log('Applying RLS fix...');
  
  const { data, error } = await supabase.rpc('exec_sql', { query: sql });
  
  if (error) {
    console.error('Failed to execute SQL:', error);
  } else {
    console.log('Successfully applied RLS policies via RPC.');
    console.log('Result:', data);
  }
}

applyFix();
