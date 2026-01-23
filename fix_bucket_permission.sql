-- Copy dan paste script ini di Supabase Dashboard (SQL Editor) untuk memperbaiki akses gambar
-- Script ini akan mengubah bucket ticket-attachments menjadi PUBLIC agar gambar bisa terlihat

-- 1. Ensure bucket exists and is public
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'ticket-attachments',
  'ticket-attachments',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/quicktime', 'video/webm']
)
ON CONFLICT (id) DO UPDATE
SET public = true;

-- 2. Reset policies to ensure public access
DROP POLICY IF EXISTS "Authenticated users view ticket attachments" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view ticket attachments" ON storage.objects;

CREATE POLICY "Anyone can view ticket attachments"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'ticket-attachments');
