-- VYBN Home Sections Seed Data
-- Run this in your Supabase SQL Editor

-- 1. Ensure table exists (optional, already in schema.sql)
CREATE TABLE IF NOT EXISTS public.home_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_type TEXT NOT NULL CHECK (section_type IN ('hero', 'content', 'category_showcase', 'featured_products')),
    image_url TEXT,
    video_url TEXT,
    title TEXT,
    subtitle TEXT,
    cta_text TEXT,
    cta_link TEXT,
    alignment TEXT CHECK (alignment IN ('left', 'center', 'right')) DEFAULT 'center',
    aspect_ratio TEXT CHECK (aspect_ratio IN ('landscape', 'portrait')) DEFAULT 'landscape',
    position INTEGER DEFAULT 0,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Clear existing (CAUTION: backup if needed)
-- DELETE FROM public.home_sections;

-- 3. Insert Premium Initial Content
INSERT INTO public.home_sections 
(section_type, title, subtitle, cta_text, cta_link, video_url, image_url, alignment, aspect_ratio, position) 
VALUES
(
    'hero', 
    'ARC-4 & Ultra Collection', 
    'On A Mission - Elevated Streetwear', 
    'Shop Now', 
    '/products', 
    'https://cdn.pixabay.com/video/2019/04/12/22745-329241940_large.mp4', -- Example high quality video
    'https://images.pexels.com/photos/16170/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    'center', 
    'landscape', 
    0
),
(
    'content', 
    'Raw Denim Series', 
    'Uncompromising Quality', 
    'Explore Denim', 
    '/products?category=denim', 
    NULL,
    'https://images.pexels.com/photos/1082528/pexels-photo-1082528.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    'left', 
    'portrait', 
    1
),
(
    'content', 
    'Luxury Accessories', 
    'The Finishing Touch', 
    'Shop Accessories', 
    '/products?category=accessories', 
    NULL,
    'https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    'right', 
    'portrait', 
    2
);
