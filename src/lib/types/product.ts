export type Category = {
  id: string
  name: string
  slug: string
  parent_id?: string
  image_url?: string
}

export type ProductVariant = {
  id: string
  product_id: string
  sku: string
  variant_attributes: Record<string, string | { name: string, value: string }> // { size: 'M', color: { name: 'Black', value: '#000000' } }
  base_price?: number
  selling_price?: number
  price_adjustment: number
  stock_quantity: number
  is_available: boolean
  images?: string[]
}

export type ProductMedia = {
  id: string
  url: string
  media_type: 'image' | 'video'
  alt_text?: string
  position: number
  is_featured: boolean
  variant_id?: string
}

export type Product = {
  id: string
  created_at?: string
  name: string
  slug: string
  short_description?: string
  long_description?: string
  description?: string
  category?: Category
  category_id?: string | null
  base_price: number
  selling_price: number
  cost_price?: number
  sku?: string
  discount_percentage?: number
  has_variants: boolean
  stock_quantity: number // if no variants
  is_active: boolean
  is_featured: boolean
  is_best_seller?: boolean
  sold_count?: number
  images?: ProductMedia[]
  card_images?: string[]
  variants?: ProductVariant[]
  // Inventory
  barcode?: string
  low_stock_threshold?: number
  track_inventory?: boolean
  // Shipping
  weight?: number
  dimensions?: {
    length?: number
    width?: number
    height?: number
  }
  // Tax
  tax_rate?: number
  hsn_code?: string
  // SEO
  seo_title?: string
  seo_description?: string
  seo_keywords?: string
  // Linked Products
  upsell_ids?: string[]
  cross_sell_ids?: string[]
  // Advanced
  purchase_note?: string
  menu_order?: number
  size_guide_url?: string
}
