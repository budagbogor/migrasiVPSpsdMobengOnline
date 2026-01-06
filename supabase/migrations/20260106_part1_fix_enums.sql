-- PART 1: FIX ENUMS
-- Run this script FIRST. It fixes the enum types.
-- We separate this because adding to an enum cannot be done in the same transaction as using it.

-- 1. Fix 'app_role' (used by user_roles table)
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'staff';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'admin';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'tech_support';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'psd';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'viewer';

-- 2. Fix 'user_role' (used by app_users table)
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'staff';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'admin';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'tech_support';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'psd';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'viewer';
