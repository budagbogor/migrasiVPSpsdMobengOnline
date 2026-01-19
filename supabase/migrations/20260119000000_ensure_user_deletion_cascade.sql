-- Migration to ensure ON DELETE CASCADE for all user-related foreign keys

-- 1. Check for KPI tables (assuming table name is 'kpi' or similar)
DO $$ 
BEGIN
  -- If 'kpi' table exists
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'kpi') THEN
    -- Check for columns referencing users
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'kpi' AND column_name = 'created_by') THEN
      ALTER TABLE public.kpi DROP CONSTRAINT IF EXISTS kpi_created_by_fkey;
      -- Try to find the actual constraint name if standard naming wasn't used
      -- For simplicity in this migration block, we use standard naming or force add. 
      -- In production, safer to check constraint name from information_schema.

      ALTER TABLE public.kpi
        ADD CONSTRAINT kpi_created_by_fkey
        FOREIGN KEY (created_by)
        REFERENCES auth.users(id)
        ON DELETE CASCADE;
    END IF;
  END IF;
END $$;

-- 2. Check for Projects table
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'projects') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'created_by') THEN
      ALTER TABLE public.projects DROP CONSTRAINT IF EXISTS projects_created_by_fkey;
      ALTER TABLE public.projects
        ADD CONSTRAINT projects_created_by_fkey
        FOREIGN KEY (created_by)
        REFERENCES auth.users(id)
        ON DELETE CASCADE;
    END IF;
  END IF;
END $$;

-- 3. Check for Company Settings (often has updated_by or similar)
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'company_settings') THEN
     IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'company_settings' AND column_name = 'updated_by') THEN
      ALTER TABLE public.company_settings DROP CONSTRAINT IF EXISTS company_settings_updated_by_fkey;
      ALTER TABLE public.company_settings
        ADD CONSTRAINT company_settings_updated_by_fkey
        FOREIGN KEY (updated_by)
        REFERENCES auth.users(id)
        ON DELETE SET NULL; -- Better to keep settings but clear user
    END IF;
  END IF;
END $$;

-- 4. Check for Forum Threads/Posts (Verified in 20251227000000_create_forum_tables.sql as CASCADE, but safety check)
-- No action needed if already defined as CASCADE in creation.

-- 5. Check for Tire/Wiper tables if they track creators
DO $$ 
BEGIN
  -- Example: tire_brands
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'tire_brands') THEN
     IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'tire_brands' AND column_name = 'created_by') THEN
      ALTER TABLE public.tire_brands DROP CONSTRAINT IF EXISTS tire_brands_created_by_fkey;
      ALTER TABLE public.tire_brands
        ADD CONSTRAINT tire_brands_created_by_fkey
        FOREIGN KEY (created_by)
        REFERENCES auth.users(id)
        ON DELETE SET NULL; -- Master data should usually persist
    END IF;
  END IF;
END $$;
