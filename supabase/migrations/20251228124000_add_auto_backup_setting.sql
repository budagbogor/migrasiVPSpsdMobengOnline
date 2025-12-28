-- Add auto_backup setting to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS auto_backup BOOLEAN DEFAULT true;
