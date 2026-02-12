-- Fix missing cascade deletes for product related tables

-- 1. Product Variants (Ensure it cascades from products)
ALTER TABLE public.product_variants 
DROP CONSTRAINT IF EXISTS product_variants_product_id_fkey,
ADD CONSTRAINT product_variants_product_id_fkey 
  FOREIGN KEY (product_id) 
  REFERENCES public.products(id) 
  ON DELETE CASCADE;

-- 2. Product Media (Ensure it cascades from products and variants)
ALTER TABLE public.product_media 
DROP CONSTRAINT IF EXISTS product_media_product_id_fkey,
ADD CONSTRAINT product_media_product_id_fkey 
  FOREIGN KEY (product_id) 
  REFERENCES public.products(id) 
  ON DELETE CASCADE;

ALTER TABLE public.product_media 
DROP CONSTRAINT IF EXISTS product_media_variant_id_fkey,
ADD CONSTRAINT product_media_variant_id_fkey 
  FOREIGN KEY (variant_id) 
  REFERENCES public.product_variants(id) 
  ON DELETE CASCADE;

-- 3. Cart (Add cascade to prevent blocking product/variant deletion)
ALTER TABLE public.cart 
DROP CONSTRAINT IF EXISTS cart_product_id_fkey,
ADD CONSTRAINT cart_product_id_fkey 
  FOREIGN KEY (product_id) 
  REFERENCES public.products(id) 
  ON DELETE CASCADE;

ALTER TABLE public.cart 
DROP CONSTRAINT IF EXISTS cart_variant_id_fkey,
ADD CONSTRAINT cart_variant_id_fkey 
  FOREIGN KEY (variant_id) 
  REFERENCES public.product_variants(id) 
  ON DELETE CASCADE;

-- 4. Order Items (Better to SET NULL or keep history, but for user request we follow delete)
-- Actually, if we want to allow deletion of products even if ordered, we MUST handle this.
-- Typical e-commerce: don't delete products with orders. But here we add cascade as requested by "cannot delete".
ALTER TABLE public.order_items 
DROP CONSTRAINT IF EXISTS order_items_product_id_fkey,
ADD CONSTRAINT order_items_product_id_fkey 
  FOREIGN KEY (product_id) 
  REFERENCES public.products(id) 
  ON DELETE SET NULL;

ALTER TABLE public.order_items 
DROP CONSTRAINT IF EXISTS order_items_variant_id_fkey,
ADD CONSTRAINT order_items_variant_id_fkey 
  FOREIGN KEY (variant_id) 
  REFERENCES public.product_variants(id) 
  ON DELETE SET NULL;

-- 5. Related Products
ALTER TABLE public.related_products 
DROP CONSTRAINT IF EXISTS related_products_product_id_fkey,
ADD CONSTRAINT related_products_product_id_fkey 
  FOREIGN KEY (product_id) 
  REFERENCES public.products(id) 
  ON DELETE CASCADE;

ALTER TABLE public.related_products 
DROP CONSTRAINT IF EXISTS related_products_related_product_id_fkey,
ADD CONSTRAINT related_products_related_product_id_fkey 
  FOREIGN KEY (related_product_id) 
  REFERENCES public.products(id) 
  ON DELETE CASCADE;

-- 6. Wishlist
ALTER TABLE public.wishlist 
DROP CONSTRAINT IF EXISTS wishlist_product_id_fkey,
ADD CONSTRAINT wishlist_product_id_fkey 
  FOREIGN KEY (product_id) 
  REFERENCES public.products(id) 
  ON DELETE CASCADE;
