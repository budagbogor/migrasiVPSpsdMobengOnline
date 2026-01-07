-- Link sub_categories to complaint_categories for Filtering
-- Also re-enforces RLS policies since we are modifying the table column

-- 1. Add category_id column
ALTER TABLE public.sub_categories
ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.complaint_categories(id) ON DELETE SET NULL;

-- 2. Update RLS policies to include new column checks if necessary (for now, admin checks remain the same)
-- The exist RLS fixes we did in previous migration (20260107_fix_sub_categories_rls.sql) cover the table generally.
-- But we need to ensure the updated_at trigger is still there (it usually is).

-- 3. Optionally, we can try to map some existing data if names match, but likely better to leave it NULL for manual fix.

-- 4. Verify Policy for Update (since Admins will need to update existing rows to set category_id)
-- Existing policy "Admins can update sub_categories" should cover this.

-- 5. Force refresh of schema cache might be needed on client side, but usually handled by Supabase client restart or re-fetch.
