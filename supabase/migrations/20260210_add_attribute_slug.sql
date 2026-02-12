-- Add slug column to variant_attributes
ALTER TABLE variant_attributes ADD COLUMN IF NOT EXISTS slug text;

-- Backfill slugs for existing attributes
UPDATE variant_attributes 
SET slug = lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g'));

-- Make slug required and unique
ALTER TABLE variant_attributes ALTER COLUMN slug SET NOT NULL;
ALTER TABLE variant_attributes ADD CONSTRAINT variant_attributes_slug_key UNIQUE (slug);
