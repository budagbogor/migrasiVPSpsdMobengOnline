-- Fix technical_reports RLS policies to include all necessary roles
-- This resolves the 403 Forbidden error when creating technical reports

-- Update SELECT policy to include customer_service and staff_cabang
DROP POLICY IF EXISTS "Users can view relevant technical reports" ON public.technical_reports;
CREATE POLICY "Users can view relevant technical reports"
ON public.technical_reports
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM complaints c
        WHERE c.id = technical_reports.complaint_id
        AND (
            c.created_by = auth.uid()
            OR c.assigned_to = auth.uid()
            OR has_role(auth.uid(), 'admin'::app_role)
            OR has_role(auth.uid(), 'tech_support'::app_role)
            OR has_role(auth.uid(), 'psd'::app_role)
            OR has_role(auth.uid(), 'viewer'::app_role)
            OR has_role(auth.uid(), 'customer_service'::app_role)
            OR has_role(auth.uid(), 'staff'::app_role)
            OR has_role(auth.uid(), 'staff_cabang'::app_role)
        )
    )
);

-- Update INSERT policy to allow all non-viewer roles
DROP POLICY IF EXISTS "Non-viewers can create technical reports" ON public.technical_reports;
CREATE POLICY "Non-viewers can create technical reports"
ON public.technical_reports
FOR INSERT
WITH CHECK (
    created_by = auth.uid()
    AND NOT has_role(auth.uid(), 'viewer'::app_role)
);

-- Update UPDATE policy to allow all non-viewer roles
DROP POLICY IF EXISTS "Non-viewers can update own technical reports" ON public.technical_reports;
CREATE POLICY "Non-viewers can update own technical reports"
ON public.technical_reports
FOR UPDATE
USING (
    created_by = auth.uid()
    AND NOT has_role(auth.uid(), 'viewer'::app_role)
);
