-- Migration to change variant_attributes.values to jsonb for key-value storage
-- Description: Changes the type of 'values' column from text[] to jsonb to store key-value pairs (e.g., Color Name -> Hex Code)

BEGIN;

-- 1. Add a temporary column
ALTER TABLE variant_attributes ADD COLUMN values_json jsonb;

-- 2. Migrate existing data (best effort conversion)
-- Convert simple text arrays ["A", "B"] to {"A": "A", "B": "B"} as a default key-value pair
UPDATE variant_attributes
SET values_json = (
  SELECT jsonb_object_agg(val, val)
  FROM unnest(values) AS val
);

-- 3. Drop the old column
ALTER TABLE variant_attributes DROP COLUMN values;

-- 4. Rename the new column to 'values'
ALTER TABLE variant_attributes RENAME COLUMN values_json TO values;

-- 5. Add a check constraint to ensure values is an object (optional but good for integrity)
-- ALTER TABLE variant_attributes ADD CONSTRAINT check_values_is_object CHECK (jsonb_typeof(values) = 'object');

COMMIT;
