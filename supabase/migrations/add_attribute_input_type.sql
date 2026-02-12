-- Add input_type column to variant_attributes table
-- This allows attributes to specify how they should be rendered (color picker, radio, checkbox, text)

ALTER TABLE variant_attributes 
ADD COLUMN IF NOT EXISTS input_type text 
CHECK (input_type IN ('text', 'color', 'radio', 'checkbox')) 
DEFAULT 'text';

-- Update display_order to be not null with default
ALTER TABLE variant_attributes 
ALTER COLUMN display_order SET DEFAULT 0;
