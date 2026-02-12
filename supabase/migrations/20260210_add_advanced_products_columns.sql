-- Add advanced product columns
ALTER TABLE products ADD COLUMN IF NOT EXISTS purchase_note text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS menu_order integer DEFAULT 0;
