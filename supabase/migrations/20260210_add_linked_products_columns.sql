-- Add linked products columns to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS upsell_ids uuid[] DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS cross_sell_ids uuid[] DEFAULT '{}';
