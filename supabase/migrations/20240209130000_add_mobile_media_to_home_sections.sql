-- Add mobile media columns to home_sections
ALTER TABLE IF EXISTS public.home_sections
ADD COLUMN IF NOT EXISTS mobile_image_url TEXT,
ADD COLUMN IF NOT EXISTS mobile_video_url TEXT;

-- Update documentation comment
COMMENT ON COLUMN public.home_sections.mobile_image_url IS 'Specific image for mobile devices';
COMMENT ON COLUMN public.home_sections.mobile_video_url IS 'Specific video for mobile devices';
