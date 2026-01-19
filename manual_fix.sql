-- 1. Clean up orphaned records (users that appear deleted but are still in app_users)
DELETE FROM public.app_users 
WHERE id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.profiles 
WHERE id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.user_roles 
WHERE user_id NOT IN (SELECT id FROM auth.users);

-- 2. Apply Cascade Deletion (ensures future deletions are clean)

-- Fix kpi table
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'kpi') THEN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'kpi' AND column_name = 'created_by') THEN
      ALTER TABLE public.kpi DROP CONSTRAINT IF EXISTS kpi_created_by_fkey;
      ALTER TABLE public.kpi
        ADD CONSTRAINT kpi_created_by_fkey
        FOREIGN KEY (created_by)
        REFERENCES auth.users(id)
        ON DELETE CASCADE;
    END IF;
  END IF;
END $$;

-- Fix projects table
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

-- Fix company_settings table
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'company_settings') THEN
     IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'company_settings' AND column_name = 'updated_by') THEN
      ALTER TABLE public.company_settings DROP CONSTRAINT IF EXISTS company_settings_updated_by_fkey;
      ALTER TABLE public.company_settings
        ADD CONSTRAINT company_settings_updated_by_fkey
        FOREIGN KEY (updated_by)
        REFERENCES auth.users(id)
        ON DELETE SET NULL;
    END IF;
  END IF;
END $$;
