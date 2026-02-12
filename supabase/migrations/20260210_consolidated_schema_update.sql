-- Migration: Consolidated Schema Update (Branches, POS, Inventory, Orders, Stock)
-- Date: 2026-02-10

-- ==========================================
-- 1. BRANCHES REFACTOR
-- ==========================================

DO $$
DECLARE
  r RECORD;
  new_addr_id uuid;
BEGIN
  -- Only proceed if address_line1 exists (meaning not yet refactored)
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'branches' AND column_name = 'address_line1') THEN
    
    -- Add address_id column if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'branches' AND column_name = 'address_id') THEN
      ALTER TABLE branches ADD COLUMN address_id uuid REFERENCES addresses(id);
    END IF;

    -- Migrate existing branch addresses to addresses table
    -- Note: We are creating "system" addresses with NULL user_id initially, or you can assign to a specific admin if needed.
    -- RLS policies might need to be adjusted to allow fetching these addresses.
    FOR r IN SELECT * FROM branches LOOP
      IF r.address_line1 IS NOT NULL THEN
        INSERT INTO addresses (
          address_type,
          full_name,
          phone,
          email,
          address_line1,
          address_line2,
          city,
          state,
          country,
          pincode,
          is_default
        ) VALUES (
          'other', -- Branch address
          r.branch_name,
          r.phone,
          r.email,
          r.address_line1,
          r.address_line2,
          r.city,
          r.state,
          'India', -- Default
          r.pincode,
          false
        ) RETURNING id INTO new_addr_id;

        UPDATE branches SET address_id = new_addr_id WHERE id = r.id;
      END IF;
    END LOOP;

    -- Drop old columns
    ALTER TABLE branches DROP COLUMN address_line1;
    ALTER TABLE branches DROP COLUMN address_line2;
    ALTER TABLE branches DROP COLUMN city;
    ALTER TABLE branches DROP COLUMN state;
    ALTER TABLE branches DROP COLUMN pincode;
  END IF;
END $$;


-- ==========================================
-- 2. POS SHIFTS REFACTOR
-- ==========================================

ALTER TABLE pos_shifts DROP COLUMN IF EXISTS expected_cash;
ALTER TABLE pos_shifts DROP COLUMN IF EXISTS actual_cash;
ALTER TABLE pos_shifts DROP COLUMN IF EXISTS cash_difference;

ALTER TABLE pos_shifts ADD COLUMN IF NOT EXISTS closing_cash decimal;


-- ==========================================
-- 3. INVENTORY REFACTOR
-- ==========================================

-- Rename branch_inventory to inventory
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'branch_inventory') THEN
    ALTER TABLE branch_inventory RENAME TO inventory;
  END IF;
END $$;

-- Rename unique index
ALTER INDEX IF EXISTS idx_branch_inventory_unique RENAME TO idx_inventory_unique;

-- Updates Policies for inventory
DROP POLICY IF EXISTS "Public can view branch inventory" ON inventory;
DROP POLICY IF EXISTS "Authenticated users can manage branch inventory" ON inventory;

-- Re-create policies with correct names/target
DROP POLICY IF EXISTS "Public can view inventory" ON inventory;
CREATE POLICY "Public can view inventory" ON inventory FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage inventory" ON inventory;
CREATE POLICY "Authenticated users can manage inventory" ON inventory FOR ALL USING (auth.role() = 'authenticated');


-- ==========================================
-- 4. ORDERS & SETTINGS
-- ==========================================

ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_notes text;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS paper_bag_charges decimal DEFAULT 0;

-- Update Settings for Paper Bag Price
INSERT INTO settings (key, value, description) 
VALUES ('paper_bag_price', '5'::jsonb, 'Price per paper bag')
ON CONFLICT (key) DO NOTHING;


-- ==========================================
-- 5. STOCK TRANSFERS SIMPLIFICATION
-- ==========================================

-- Add items jsonb column
ALTER TABLE stock_transfers ADD COLUMN IF NOT EXISTS items jsonb DEFAULT '[]'::jsonb;

-- Migrate data from stock_transfer_items to items column
-- Aggregates items into a JSON array for each transfer
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'stock_transfer_items') THEN
    UPDATE stock_transfers st
    SET items = (
      SELECT jsonb_agg(
        jsonb_build_object(
          'product_id', sti.product_id,
          'variant_id', sti.variant_id,
          'quantity', sti.quantity
        )
      )
      FROM stock_transfer_items sti
      WHERE sti.transfer_id = st.id
    )
    WHERE EXISTS (SELECT 1 FROM stock_transfer_items sti WHERE sti.transfer_id = st.id);
  END IF;
END $$;

-- Drop stock_transfer_items table
DROP TABLE IF EXISTS stock_transfer_items;


-- ==========================================
-- 6. CLEANUP (DROP UNUSED TABLES)
-- ==========================================

DROP TABLE IF EXISTS seo_redirects;
DROP TABLE IF EXISTS related_products;

-- ==========================================
-- MIGRATION COMPLETE
-- ==========================================
