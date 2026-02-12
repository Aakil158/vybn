-- Migration to remove brands functionality and add attribute input type
-- Date: 2026-02-07

-- 1. Cleanup Products Table
ALTER TABLE public.products 
DROP CONSTRAINT IF EXISTS products_brand_id_fkey;

ALTER TABLE public.products 
DROP COLUMN IF EXISTS brand_id;

-- 2. Drop Brands Table
DROP TABLE IF EXISTS public.brands CASCADE;

-- 3. Update variant_attributes table
-- Add input_type column if not exists
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'variant_attributes' AND column_name = 'input_type') THEN
        ALTER TABLE public.variant_attributes ADD COLUMN input_type text CHECK (input_type IN ('text', 'color', 'radio', 'checkbox')) DEFAULT 'text';
    END IF;
END $$;

-- Update display_order default if not already set
ALTER TABLE public.variant_attributes 
ALTER COLUMN display_order SET DEFAULT 0;
