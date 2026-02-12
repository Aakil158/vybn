-- Fix division by zero in discount_percentage generated column
ALTER TABLE products DROP COLUMN IF EXISTS discount_percentage;
ALTER TABLE products ADD COLUMN discount_percentage decimal 
GENERATED ALWAYS AS (
  CASE 
    WHEN base_price = 0 THEN 0 
    ELSE (base_price - selling_price) / base_price * 100 
  END
) STORED;
