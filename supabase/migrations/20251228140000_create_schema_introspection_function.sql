-- Function to dynamically generate schema documentation for the Chatbot
-- This ensures the chatbot always knows about new columns or tables added to the whitelist.

CREATE OR REPLACE FUNCTION get_chat_schema()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions -- Secure search path
AS $$
DECLARE
    schema_text TEXT := '';
    table_rec RECORD;
    cols TEXT;
    table_desc TEXT;
BEGIN
    schema_text := E'The database has the following key tables (Dynamic Real-time Schema):\n\n';

    -- specific tables to include (Whitelist)
    FOR table_rec IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name IN (
            'complaints', 
            'vehicle_specifications', 
            'technical_reports', 
            'car_brands', 
            'car_models', 
            'branches',
            'company_settings',
            'forum_threads',
            'forum_posts'
        )
        ORDER BY table_name
    LOOP
        -- basic description based on name
        top_desc := CASE 
            WHEN table_rec.table_name = 'complaints' THEN 'Customer complaints tickets'
            WHEN table_rec.table_name = 'vehicle_specifications' THEN 'Technical specs of vehicles (MAIN SOURCE FOR SPECS like Oil, Tire, Wiper)'
            WHEN table_rec.table_name = 'technical_reports' THEN 'Technician analysis reports'
            WHEN table_rec.table_name = 'car_brands' THEN 'Vehicle brand reference'
            WHEN table_rec.table_name = 'car_models' THEN 'Vehicle model reference'
            WHEN table_rec.table_name = 'branches' THEN 'Office/Workshop branches'
            WHEN table_rec.table_name = 'company_settings' THEN 'Global app configuration'
            WHEN table_rec.table_name = 'forum_threads' THEN 'User discussion topics'
            WHEN table_rec.table_name = 'forum_posts' THEN 'Replies to threads'
            ELSE 'Data table'
        END;

        -- Get columns
        SELECT string_agg(column_name || ' (' || data_type || ')', ', ' ORDER BY ordinal_position)
        INTO cols
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = table_rec.table_name;

        schema_text := schema_text || 'Table: ' || table_rec.table_name || E'\n';
        schema_text := schema_text || '   - Description: ' || top_desc || E'\n';
        schema_text := schema_text || '   - Columns: ' || cols || E'\n\n';
    END LOOP;

    -- Append Relationships (Static for now as they are harder to infer reliably without FK queries which are complex)
    schema_text := schema_text || E'Key Relationships:\n';
    schema_text := schema_text || E'- car_models.brand_id -> car_brands.id\n';
    schema_text := schema_text || E'- vehicle_specifications.model_id -> car_models.id\n';
    schema_text := schema_text || E'- vehicle_specifications.brand_id -> car_brands.id\n';
    schema_text := schema_text || E'- technical_reports.complaint_id -> complaints.id\n';
    schema_text := schema_text || E'- forum_posts.thread_id -> forum_threads.id\n';
    
    RETURN schema_text;
END;
$$;

-- Grant access to service role (and potentially authenticated users if needed, though this is for edge function)
GRANT EXECUTE ON FUNCTION get_chat_schema() TO service_role;
GRANT EXECUTE ON FUNCTION get_chat_schema() TO authenticated;
GRANT EXECUTE ON FUNCTION get_chat_schema() TO anon;
