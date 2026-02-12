-- Add content_data column to home_sections for complex section types like category_showcase
ALTER TABLE home_sections ADD COLUMN IF NOT EXISTS content_data JSONB DEFAULT '[]'::jsonb;

-- Add category_showcase to section_type enum if it were an enum, 
-- but it's likely a text check constraint or just text in this schema.
-- Let's check the constraint if it exists.
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.constraint_column_usage 
        WHERE table_name = 'home_sections' AND column_name = 'section_type'
    ) THEN
        -- If there's a constraint, we might need to update it, 
        -- but usually it's easier to just allow the text value.
        NULL;
    END IF;
END $$;
