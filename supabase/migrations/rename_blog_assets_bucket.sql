-- Migration: Rename blog-assets bucket to assets and expand MIME types
-- 1. Create the new 'assets' bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES (
    'assets', 
    'assets', 
    true, 
    52428800, -- 50MB
    ARRAY[
        'image/jpeg', 
        'image/png', 
        'image/webp', 
        'image/gif', 
        'image/svg+xml', 
        'video/mp4', 
        'video/webm', 
        'video/quicktime'
    ]
)
ON CONFLICT (id) DO UPDATE SET
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Migrate existing files from blog-assets to assets (if any)
UPDATE storage.objects 
SET bucket_id = 'assets' 
WHERE bucket_id = 'blog-assets';

-- 3. Create RLS Policies for the new 'assets' bucket
-- (Copying the logic from blog-assets)

-- Public Read
DROP POLICY IF EXISTS "Assets are publicly accessible." ON storage.objects;
CREATE POLICY "Assets are publicly accessible."
  ON storage.objects FOR SELECT USING (bucket_id = 'assets');

-- Authenticated Upload
DROP POLICY IF EXISTS "Authenticated users can upload assets." ON storage.objects;
CREATE POLICY "Authenticated users can upload assets."
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'assets' AND auth.role() = 'authenticated');

-- Authenticated Update
DROP POLICY IF EXISTS "Authenticated users can update assets." ON storage.objects;
CREATE POLICY "Authenticated users can update assets."
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'assets' AND auth.role() = 'authenticated');

-- Authenticated Delete
DROP POLICY IF EXISTS "Authenticated users can delete assets." ON storage.objects;
CREATE POLICY "Authenticated users can delete assets."
  ON storage.objects FOR DELETE
  USING (bucket_id = 'assets' AND auth.role() = 'authenticated');

-- 4. (Optional) Remove the old bucket if empty
-- DELETE FROM storage.buckets WHERE id = 'blog-assets' AND NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id = 'blog-assets');
