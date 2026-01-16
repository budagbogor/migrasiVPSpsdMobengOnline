-- Enable RLS on password_reset_attempts if not already enabled
ALTER TABLE IF EXISTS public.password_reset_attempts ENABLE ROW LEVEL SECURITY;

-- Policy to allow Admins to view all reset attempts (for audit/monitoring)
DROP POLICY IF EXISTS "Admins can view reset attempts" ON public.password_reset_attempts;
CREATE POLICY "Admins can view reset attempts"
  ON public.password_reset_attempts
  FOR SELECT
  USING (
    has_role(auth.uid(), 'admin'::app_role) OR
    has_role(auth.uid(), 'tech_support'::app_role)
  );

-- Implicitly, service_role has full access.
-- No other access is granted (no INSERT/UPDATE/DELETE for authenticated users or anon),
-- which is correct as insertion is handled by the Edge Function (service_role).
