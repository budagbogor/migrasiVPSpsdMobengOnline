-- Change this email to the one you are having trouble with
\set target_email 'EMAIL_YANG_BERMASALAH@example.com' 

DO $$
DECLARE
    v_user_id uuid;
    v_target_email text := 'masukkan_email_disini@example.com'; -- Ganti ini jika menjalankan di SQL Editor biasa, atau gunakan variable di atas
BEGIN
    -- Ganti email di bawah ini dengan email yang gagal dibuat!
    v_target_email := 'email_yang_error@example.com'; 
    
    -- 1. Cari ID user berdasarkan email
    SELECT id INTO v_user_id FROM auth.users WHERE email = v_target_email;
    
    IF v_user_id IS NOT NULL THEN
        RAISE NOTICE 'Found user % with ID %', v_target_email, v_user_id;
        
        -- 2. Hapus manual dari tabel-tabel terkait (jika cascade belum jalan)
        DELETE FROM public.app_users WHERE id = v_user_id;
        DELETE FROM public.profiles WHERE id = v_user_id;
        DELETE FROM public.user_roles WHERE user_id = v_user_id;
        
        -- 3. Hapus dari related tables (KPI, Projects) untuk memastikan auth.users bisa dihapus
        -- (Ini akan menghapus data yang dibuat user tersebut)
        DELETE FROM public.kpi WHERE created_by = v_user_id;
        DELETE FROM public.projects WHERE created_by = v_user_id;
        -- Tambahkan tabel lain jika perlu
        
        -- 4. Akhirnya hapus dari auth.users
        DELETE FROM auth.users WHERE id = v_user_id;
        
        RAISE NOTICE 'User % deleted successfully.', v_target_email;
    ELSE
        RAISE NOTICE 'User % not found in auth.users. Checking app_users...', v_target_email;
        -- Cek jika ada di app_users tapi tidak di auth (orphaned)
        DELETE FROM public.app_users WHERE email = v_target_email;
        RAISE NOTICE 'Cleaned up potential orphan in app_users for %', v_target_email;
    END IF;
END $$;
