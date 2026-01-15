-- Add staff_cabang role and refine RLS policies for branch-based access control
-- This implements the refined RBAC system with:
-- 1. admin: full access to all menus and CRUD
-- 2. psd, tech_support, customer_service: full access to main menus and CRUD
-- 3. staff_cabang: main menu access, CRUD only for their branch tickets
-- 4. viewer: read-only access to main menus

-- Add staff_cabang role to enums
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'staff_cabang';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'staff_cabang';

-- Update complaints SELECT policy for branch-based access
DROP POLICY IF EXISTS "Users can view relevant complaints" ON public.complaints;
CREATE POLICY "Users can view relevant complaints" ON public.complaints
FOR SELECT USING (
  -- Admin, psd, tech_support, customer_service, viewer can see all
  has_role(auth.uid(), 'admin'::app_role) OR
  has_role(auth.uid(), 'psd'::app_role) OR
  has_role(auth.uid(), 'tech_support'::app_role) OR
  has_role(auth.uid(), 'customer_service'::app_role) OR
  has_role(auth.uid(), 'viewer'::app_role) OR
  -- staff_cabang can see all (but edit only their branch)
  has_role(auth.uid(), 'staff_cabang'::app_role) OR
  -- staff (legacy) can see all
  has_role(auth.uid(), 'staff'::app_role) OR
  -- Users can see tickets they created or are assigned to
  created_by = auth.uid() OR
  assigned_to = auth.uid()
);

-- Update complaints INSERT policy
DROP POLICY IF EXISTS "Staff can create complaints" ON public.complaints;
CREATE POLICY "Staff can create complaints" ON public.complaints
FOR INSERT WITH CHECK (
  -- Everyone except viewer can create
  NOT has_role(auth.uid(), 'viewer'::app_role)
);

-- Update complaints UPDATE policy with branch restriction for staff_cabang
DROP POLICY IF EXISTS "Users can update complaints" ON public.complaints;
CREATE POLICY "Users can update complaints" ON public.complaints
FOR UPDATE USING (
  -- Admin can update all
  has_role(auth.uid(), 'admin'::app_role) OR
  -- psd, tech_support, customer_service can update all
  has_role(auth.uid(), 'psd'::app_role) OR
  has_role(auth.uid(), 'tech_support'::app_role) OR
  has_role(auth.uid(), 'customer_service'::app_role) OR
  -- staff (legacy) can update all
  has_role(auth.uid(), 'staff'::app_role) OR
  -- staff_cabang can only update tickets in their branch
  (has_role(auth.uid(), 'staff_cabang'::app_role) AND
   branch = (SELECT branch FROM profiles WHERE id = auth.uid())) OR
  -- Users can update tickets they created or are assigned to
  created_by = auth.uid() OR
  assigned_to = auth.uid()
) WITH CHECK (
  -- Same conditions for WITH CHECK
  has_role(auth.uid(), 'admin'::app_role) OR
  has_role(auth.uid(), 'psd'::app_role) OR
  has_role(auth.uid(), 'tech_support'::app_role) OR
  has_role(auth.uid(), 'customer_service'::app_role) OR
  has_role(auth.uid(), 'staff'::app_role) OR
  (has_role(auth.uid(), 'staff_cabang'::app_role) AND
   branch = (SELECT branch FROM profiles WHERE id = auth.uid())) OR
  created_by = auth.uid() OR
  assigned_to = auth.uid()
);

-- Update complaint_history INSERT policy to include customer_service and staff_cabang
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
      has_role(auth.uid(), 'customer_service'::app_role) OR
      has_role(auth.uid(), 'staff'::app_role) OR
      has_role(auth.uid(), 'staff_cabang'::app_role)
    )
  )
);

-- Update complaint_history SELECT policy to include customer_service and staff_cabang
DROP POLICY IF EXISTS "Users can view relevant complaint history" ON public.complaint_history;
CREATE POLICY "Users can view relevant complaint history" ON public.complaint_history
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM complaints c
    WHERE c.id = complaint_history.complaint_id
    AND (
      c.created_by = auth.uid() OR 
      c.assigned_to = auth.uid() OR 
      has_role(auth.uid(), 'admin'::app_role) OR 
      has_role(auth.uid(), 'tech_support'::app_role) OR
      has_role(auth.uid(), 'psd'::app_role) OR
      has_role(auth.uid(), 'viewer'::app_role) OR
      has_role(auth.uid(), 'customer_service'::app_role) OR
      has_role(auth.uid(), 'staff'::app_role) OR
      has_role(auth.uid(), 'staff_cabang'::app_role)
    )
  )
);
