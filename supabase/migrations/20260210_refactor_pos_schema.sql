-- Migration: Refactor POS Shifts and Inventory Schema
-- Date: 2026-02-10

-- 1. Refactor pos_shifts table
ALTER TABLE pos_shifts DROP COLUMN IF EXISTS expected_cash;
ALTER TABLE pos_shifts DROP COLUMN IF EXISTS actual_cash;
ALTER TABLE pos_shifts DROP COLUMN IF EXISTS cash_difference;

ALTER TABLE pos_shifts ADD COLUMN IF NOT EXISTS closing_cash decimal;

-- 2. Rename branch_inventory table to inventory
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'branch_inventory') THEN
    ALTER TABLE branch_inventory RENAME TO inventory;
  END IF;
END $$;

-- 3. Rename index
ALTER INDEX IF EXISTS idx_branch_inventory_unique RENAME TO idx_inventory_unique;

-- 4. Update Policies for inventory table
-- Drop old policies (names might still be old even if attached to renamed table)
DROP POLICY IF EXISTS "Public can view branch inventory" ON inventory;
DROP POLICY IF EXISTS "Authenticated users can manage branch inventory" ON inventory;

-- Create new policies with correct names
CREATE POLICY "Public can view inventory" ON inventory
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can manage inventory" ON inventory
  FOR ALL USING (auth.role() = 'authenticated');
