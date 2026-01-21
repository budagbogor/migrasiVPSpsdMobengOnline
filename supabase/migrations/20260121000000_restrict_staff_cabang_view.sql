-- Membatasi staff_cabang untuk hanya bisa melihat tiket dari cabangnya saja
-- Sebelumnya: staff_cabang bisa melihat semua tiket
-- Sesudahnya: staff_cabang hanya bisa melihat tiket dari cabangnya

DROP POLICY IF EXISTS "Users can view relevant complaints" ON public.complaints;

CREATE POLICY "Users can view relevant complaints" ON public.complaints
FOR SELECT USING (
  -- Admin, psd, tech_support, customer_service, viewer, staff dapat melihat semua tiket
  has_role(auth.uid(), 'admin'::app_role) OR
  has_role(auth.uid(), 'psd'::app_role) OR
  has_role(auth.uid(), 'tech_support'::app_role) OR
  has_role(auth.uid(), 'customer_service'::app_role) OR
  has_role(auth.uid(), 'viewer'::app_role) OR
  has_role(auth.uid(), 'staff'::app_role) OR
  -- staff_cabang HANYA bisa melihat tiket dari cabangnya sendiri
  (has_role(auth.uid(), 'staff_cabang'::app_role) AND
   branch = (SELECT branch FROM profiles WHERE id = auth.uid())) OR
  -- Users dapat melihat tiket yang mereka buat atau yang ditugaskan kepada mereka
  created_by = auth.uid() OR
  assigned_to = auth.uid()
);
