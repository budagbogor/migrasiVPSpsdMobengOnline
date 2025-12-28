-- Create table for company settings (singleton)
CREATE TABLE IF NOT EXISTS public.company_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    name TEXT NOT NULL DEFAULT 'PT Mobeng Indonesia',
    email TEXT DEFAULT 'info@mobeng.com',
    phone TEXT DEFAULT '021-12345678',
    website TEXT DEFAULT 'www.mobeng.com',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.company_settings ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can read
DROP POLICY IF EXISTS "Authenticated users can view company settings" ON public.company_settings;
CREATE POLICY "Authenticated users can view company settings"
    ON public.company_settings
    FOR SELECT
    USING (auth.role() = 'authenticated');

-- Policy: Admins can update
DROP POLICY IF EXISTS "Admins can update company settings" ON public.company_settings;
CREATE POLICY "Admins can update company settings"
    ON public.company_settings
    FOR UPDATE
    USING (
        exists (
            select 1 from public.user_roles
            where user_roles.user_id = auth.uid()
            and user_roles.role = 'admin'
        )
    )
    WITH CHECK (
        exists (
            select 1 from public.user_roles
            where user_roles.user_id = auth.uid()
            and user_roles.role = 'admin'
        )
    );

-- Insert default row if not exists
INSERT INTO public.company_settings (id, name, email, phone, website)
VALUES (1, 'PT Mobeng Indonesia', 'info@mobeng.com', '021-12345678', 'www.mobeng.com')
ON CONFLICT (id) DO NOTHING;
