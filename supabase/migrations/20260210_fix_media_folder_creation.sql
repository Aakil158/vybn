-- Migration: Fix media folder creation (Refined with Permissions)
-- Description: Add missing MIME types, rename bucket, and enforce role-based CRUD permissions.

-- 1. Ensure 'blog-assets' bucket exists and is public
INSERT INTO storage.buckets (id, name, public)
VALUES ('blog-assets', 'blog-assets', true)
ON CONFLICT (id) DO UPDATE SET public = excluded.public;

-- Move any objects from 'blog-images' if it still somehow has data (redundant but safe)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'blog-images') THEN
        UPDATE storage.objects SET bucket_id = 'blog-assets' WHERE bucket_id = 'blog-images';
        -- We won't delete the old bucket here just in case, but objects are moved.
    END IF;
END $$;

-- 2. Update allowed_mime_types for buckets that need folder support
UPDATE storage.buckets
SET allowed_mime_types = array_cat(allowed_mime_types, ARRAY['text/plain', 'application/octet-stream'])
WHERE id IN ('assets', 'product-gallery', 'avatars', 'blog-assets')
AND allowed_mime_types IS NOT NULL
AND NOT (allowed_mime_types @> ARRAY['text/plain', 'application/octet-stream']);

-- 3. RLS Policies Configuration

-- Blog Assets Bucket: FULL CRUD for all staff (including bloggers)
DROP POLICY IF EXISTS "Authenticated users can upload blog images." ON storage.objects;
DROP POLICY IF EXISTS "Staff can delete blog images." ON storage.objects;
DROP POLICY IF EXISTS "Blog images are publicly accessible." ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload blog assets." ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update blog assets." ON storage.objects;
DROP POLICY IF EXISTS "Blog assets are publicly accessible." ON storage.objects;
DROP POLICY IF EXISTS "Staff can delete blog assets." ON storage.objects;

CREATE POLICY "Authenticated users can upload blog assets."
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'blog-assets' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update blog assets."
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'blog-assets' AND auth.role() = 'authenticated');

CREATE POLICY "Blog assets are publicly accessible."
  ON storage.objects FOR SELECT USING (bucket_id = 'blog-assets');

CREATE POLICY "Staff can delete blog assets."
  ON storage.objects FOR DELETE
  USING (bucket_id = 'blog-assets' AND auth.role() = 'authenticated');

-- Product Gallery Bucket
DROP POLICY IF EXISTS "Authenticated users can upload product images." ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update product images." ON storage.objects;
DROP POLICY IF EXISTS "Only admins can delete product images." ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload product gallery images." ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update product gallery images." ON storage.objects;
DROP POLICY IF EXISTS "Only admins can delete product gallery images." ON storage.objects;

CREATE POLICY "Authenticated users can upload product gallery images."
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'product-gallery' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update product gallery images."
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'product-gallery' AND auth.role() = 'authenticated');

CREATE POLICY "Only admins can delete product gallery images."
  ON storage.objects FOR DELETE
  USING (bucket_id = 'product-gallery' AND public.is_admin());

-- Assets Bucket
DROP POLICY IF EXISTS "Authenticated users can upload assets." ON storage.objects;
CREATE POLICY "Authenticated users can upload assets."
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'assets' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can update assets." ON storage.objects;
CREATE POLICY "Authenticated users can update assets."
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'assets' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Only admins can delete assets." ON storage.objects;
CREATE POLICY "Only admins can delete assets."
  ON storage.objects FOR DELETE
  USING (bucket_id = 'assets' AND public.is_admin());

-- Avatars Bucket
DROP POLICY IF EXISTS "Authenticated users can upload avatars." ON storage.objects;
CREATE POLICY "Authenticated users can upload avatars."
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Users can update their own avatars." ON storage.objects;
CREATE POLICY "Users can update their own avatars."
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'avatars' AND auth.role() = 'authenticated');

-- 4. Fix Blog Post 404 & Author Relationships
-- Ensure the users table has a public select policy so visitors can see author names
DROP POLICY IF EXISTS "Public can view author profiles" ON public.users;
CREATE POLICY "Public can view author profiles"
  ON public.users FOR SELECT
  USING (true);

-- Ensure the relationship exists for the 'posts' -> 'users' join to work in PostgREST
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_posts_author'
    ) THEN
        ALTER TABLE public.posts 
        ADD CONSTRAINT fk_posts_author 
        FOREIGN KEY (author_id) 
        REFERENCES public.users(id);
    END IF;
END $$;

-- Fix dangling author references if any (ensure we have at least one valid author)
-- Note: 'dd8f5c79-6f17-46d9-81f3-3fc7cfa3b463' was identified as the current author id in posts
-- If it's missing from users table, we create a placeholder so the join doesn't break
INSERT INTO public.users (id, full_name, role, email)
VALUES ('dd8f5c79-6f17-46d9-81f3-3fc7cfa3b463', 'VYBN Author', 'blogger', 'author@vybn.fashion')
ON CONFLICT (id) DO NOTHING;
