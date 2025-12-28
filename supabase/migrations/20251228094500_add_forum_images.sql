-- Create storage bucket for forum attachments
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'forum-attachments', 
  'forum-attachments', 
  true,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4']
) ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload files
DROP POLICY IF EXISTS "Authenticated users can upload forum attachments" ON storage.objects;
CREATE POLICY "Authenticated users can upload forum attachments"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'forum-attachments' 
  AND auth.role() = 'authenticated'
);

-- Allow anyone to view forum attachments (public bucket)
DROP POLICY IF EXISTS "Anyone can view forum attachments" ON storage.objects;
CREATE POLICY "Anyone can view forum attachments"
ON storage.objects FOR SELECT
USING (bucket_id = 'forum-attachments');

-- Allow users to delete their own uploads
DROP POLICY IF EXISTS "Users can delete own forum attachments" ON storage.objects;
CREATE POLICY "Users can delete own forum attachments"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'forum-attachments' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Add attachments column to forum_threads
ALTER TABLE public.forum_threads
ADD COLUMN IF NOT EXISTS attachments JSONB DEFAULT '[]'::jsonb;

-- Add attachments column to forum_posts
ALTER TABLE public.forum_posts
ADD COLUMN IF NOT EXISTS attachments JSONB DEFAULT '[]'::jsonb;

COMMENT ON COLUMN public.forum_threads.attachments IS 'Array of attachment URLs/Metadata';
COMMENT ON COLUMN public.forum_posts.attachments IS 'Array of attachment URLs/Metadata';
