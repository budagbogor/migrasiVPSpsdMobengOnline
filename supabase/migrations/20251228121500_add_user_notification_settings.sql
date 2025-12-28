-- Add notification settings to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS notify_email BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS notify_status BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS notify_reminder BOOLEAN DEFAULT false;
