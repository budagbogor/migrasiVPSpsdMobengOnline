-- Relax RLS policy for vehicle_specifications to allow authenticated users to update
DROP POLICY IF EXISTS "Allow users to update vehicle specifications" ON vehicle_specifications;

CREATE POLICY "Allow users to update vehicle specifications"
    ON vehicle_specifications
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);
