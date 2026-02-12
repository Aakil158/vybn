-- Migration to update the check constraint for home_sections section_type
-- This allows 'category_showcase' as a valid section type

DO $$ 
DECLARE
    constraint_name TEXT;
BEGIN
    -- Find the check constraint on section_type
    SELECT conname INTO constraint_name
    FROM pg_constraint con
    JOIN pg_attribute att ON att.attrelid = con.conrelid AND att.attnum = ANY(con.conkey)
    WHERE con.contype = 'c' 
      AND con.conrelid = 'public.home_sections'::regclass
      AND att.attname = 'section_type';

    -- Drop the constraint if found
    IF constraint_name IS NOT NULL THEN
        EXECUTE 'ALTER TABLE public.home_sections DROP CONSTRAINT ' || constraint_name;
    END IF;

    -- Add the new constraint
    ALTER TABLE public.home_sections 
    ADD CONSTRAINT home_sections_section_type_check 
    CHECK (section_type IN ('hero', 'content', 'category_showcase'));
END $$;
