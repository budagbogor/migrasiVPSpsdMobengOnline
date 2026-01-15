-- Fix complaint_history INSERT policy to allow staff users to create history entries
-- This resolves the 403 Forbidden error when staff users try to add comments or escalate tickets

DROP POLICY IF EXISTS "Users create own history entries" ON public.complaint_history;

CREATE POLICY "Users create own history entries" ON public.complaint_history
FOR INSERT WITH CHECK (
  (performed_by = auth.uid()) 
  AND NOT has_role(auth.uid(), 'viewer'::app_role)
  AND EXISTS (
    SELECT 1 FROM complaints c
    WHERE c.id = complaint_history.complaint_id
    AND (
      c.created_by = auth.uid() OR 
      c.assigned_to = auth.uid() OR 
      has_role(auth.uid(), 'admin'::app_role) OR 
      has_role(auth.uid(), 'tech_support'::app_role) OR
      has_role(auth.uid(), 'psd'::app_role) OR
      has_role(auth.uid(), 'staff'::app_role)
    )
  )
);
