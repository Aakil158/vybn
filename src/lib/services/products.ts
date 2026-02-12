"use server"

import { createClient } from '@/utils/supabase/server'
import { Product } from '@/lib/types/product'

export async function getProducts(options?: {
  categorySlug?: string,
  search?: string,
  minPrice?: number,
  maxPrice?: number,
  sort?: string, // 'newest', 'price_asc', 'price_desc', 'bestsellers'
  limit?: number,
  offset?: number,
  attributes?: Record<string, string[]>,
  featured?: boolean
}) {
  const supabase = await createClient()

  let topProductIds: string[] = []

  // If sorting by bestsellers, get the IDs first
  if (options?.sort === 'bestsellers') {
    const { data: items } = await supabase
      .from('order_items')
      .select('product_id, quantity')

    if (items) {
      const stats = new Map<string, number>()
      items.forEach(item => {
        if (item.product_id) {
          stats.set(item.product_id, (stats.get(item.product_id) || 0) + item.quantity)
        }
      })

      topProductIds = Array.from(stats.entries())
        .sort((a, b) => b[1] - a[1])
        .map(entry => entry[0])
    }
  }

  // Start building the query
  // Determine join types based on filters
  // If we filter by a related table column, we MUST use !inner
  const categoryJoin = 'categories(*)' // Changed from !inner to left join as we filter by ID on products table
  const variantsJoin = (options?.attributes && Object.keys(options.attributes).length > 0)
    ? 'product_variants!inner(*)'
    : 'product_variants(*)'

  // Hierarchical Category Filtering
  let categoryIds: string[] = []
  if (options?.categorySlug) {
    // 1. Get the main category
    const { data: mainCategory } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', options.categorySlug)
      .single()

    if (mainCategory) {
      categoryIds.push(mainCategory.id)

      // 2. Get immediate children (sub-categories)
      const { data: subCategories } = await supabase
        .from('categories')
        .select('id')
        .eq('parent_id', mainCategory.id)

      if (subCategories) {
        categoryIds.push(...subCategories.map(c => c.id))
      }
    } else {
      // Category slug provided but not found - return empty result
      return { data: [], count: 0 }
    }
  }

  let query = supabase
    .from('products')
    .select(`
      *,
      category:${categoryJoin},
      images:product_media(*),
      variants:${variantsJoin}
    `, { count: 'exact' })

  if (categoryIds.length > 0) {
    query = query.in('category_id', categoryIds)
  }

  if (options?.search) {
    query = query.ilike('name', `%${options.search}%`)
  }

  if (options?.minPrice !== undefined) {
    query = query.gte('selling_price', options.minPrice)
  }

  if (options?.maxPrice !== undefined) {
    query = query.lte('selling_price', options.maxPrice)
  }

  // Handle specific sort-based filtering
  if (options?.sort === 'featured' || options?.featured) {
    query = query.eq('is_featured', true)
  }

  if (options?.sort === 'sale') {
    // Assuming discount_percentage is populated and reliable. 
    // Alternatively: query.lt('selling_price', supabase.raw('base_price')) if supported or similar.
    // simpler: discount_percentage > 0
    query = query.gt('discount_percentage', 0)
  }

  // Attribute Filtering
  if (options?.attributes) {
    for (const [name, values] of Object.entries(options.attributes)) {
      if (values && values.length > 0) {
        if (name.toLowerCase() === 'color') {
          // Use properly quoted values and scoped filter for variants
          const conditions = values.map(val =>
            `variant_attributes->${name}->>name.eq."${val}",variant_attributes->>${name}.eq."${val}"`
          ).join(',')
          query = query.or(conditions, { foreignTable: 'variants' })
        } else {
          // For standard attributes, scoped filter
          const conditions = values.map(val =>
            `variant_attributes->>${name}.eq."${val}"`
          ).join(',')
          query = query.or(conditions, { foreignTable: 'variants' })
        }
      }
    }
  }

  // Sorting
  switch (options?.sort) {
    case 'price_asc':
      query = query.order('selling_price', { ascending: true })
      break
    case 'price_desc':
      query = query.order('selling_price', { ascending: false })
      break
    case 'bestsellers':
      if (topProductIds.length > 0) {
        query = query.in('id', topProductIds)
      }
      break
    case 'newest':
    case 'featured': // Default sort for featured is newest unless specified otherwise
      query = query.order('created_at', { ascending: false })
      break
    case 'sale':
      // Sort by highest discount (offer) to lowest
      query = query.order('discount_percentage', { ascending: false })
      break
    default:
      query = query.order('created_at', { ascending: false })
      break
  }

  // Pagination
  if (options?.limit) {
    query = query.limit(options.limit)
  }

  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 10) - 1)
  }

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching products:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code
    })
    return { data: [], count: 0 }
  }

  let resultData = data as Product[]

  // In-memory sort for bestsellers
  if (options?.sort === 'bestsellers' && topProductIds.length > 0) {
    resultData.sort((a, b) => {
      const indexA = topProductIds.indexOf(a.id)
      const indexB = topProductIds.indexOf(b.id)
      // If id not found (shouldn't happen with .in()), put at end
      const safeIndexA = indexA === -1 ? 999999 : indexA
      const safeIndexB = indexB === -1 ? 999999 : indexB
      return safeIndexA - safeIndexB
    })
  }

  return { data: resultData, count: count || 0 }
}

export async function getAttributeValues(attributeName: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('variant_attributes')
    .select('values')
    .eq('name', attributeName)
    .single()

  if (error || !data) return []
  return data.values as string[]
}

export async function getProductBySlug(slug: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      images:product_media(*),
      variants:product_variants(*)
    `)
    .eq('slug', slug)
    .single()

  if (error) return null

  const product = data as Product

  // Derive card_images from product_media (images without variant_id)
  // We prioritize by position, and take up to 2
  if (product.images) {
    product.card_images = product.images
      .filter(img => !img.variant_id)
      .sort((a, b) => a.position - b.position)
      .slice(0, 2) // We only need the first 2 for card images
      .map(img => img.url)
  }

  return product
}

export async function getProductVariants(productId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('product_variants')
    .select('*')
    .eq('product_id', productId)
    .eq('is_available', true)

  if (error) {
    console.error('Error fetching variants:', error)
    return []
  }
  return data
}

export async function getCategories() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('name')

  if (error) return []
  return data
}

// ADMIN ACTIONS

// Helper to generate unique slug
async function generateUniqueSlug(baseSlug: string, supabase: any) {
  let slug = baseSlug
  let counter = 1

  while (true) {
    const { data } = await supabase
      .from('products')
      .select('id')
      .eq('slug', slug)
      .single()

    if (!data) return slug

    slug = `${baseSlug}-${counter}`
    counter++
  }
}

export async function createProduct(productData: Partial<Product>) {
  const supabase = await createClient()

  // Ensure slug is unique
  if (productData.slug) {
    productData.slug = await generateUniqueSlug(productData.slug, supabase)
  }

  const { data, error } = await supabase
    .from('products')
    .insert(productData)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateProduct(id: string, productData: Partial<Product>) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('products')
    .update(productData)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteProduct(id: string) {
  const supabase = await createClient()
  console.log(`[deleteProduct] Attempting to delete product ${id}`)

  // Manual Cascade Delete - standardizing cleanup since DB cascade might be missing
  try {
    // 1. Decouple from users/carts/orders
    await supabase.from('cart').delete().eq('product_id', id)
    await supabase.from('wishlist').delete().eq('product_id', id)
    await supabase.from('reviews').delete().eq('product_id', id)

    // Update order items to preserve history but allow product deletion
    await supabase.from('order_items').update({ product_id: null, variant_id: null }).eq('product_id', id)

    // 2. Remove product data
    await supabase.from('product_media').delete().eq('product_id', id)
    await supabase.from('related_products').delete().or(`product_id.eq.${id},related_product_id.eq.${id}`)
    await supabase.from('inventory').delete().eq('product_id', id)
    await supabase.from('inventory_movements').delete().eq('product_id', id)

    // Variants need to be deleted before product (if no cascade) 
    // AND we need to handle their dependencies (like cart/order_items, handled above via product_id check usually, 
    // but let's be safe and check variant_id too if needed, though product_id nulling on order_items covers it)
    // Actually order_items link to variants too.
    // We should get all variant IDs first if we want to be precise, but setting NULL on order_items where product_id = id covers both columns usually? 
    // No, order_items has variant_id. We should update based on product_id.

    // Clean up variants
    await supabase.from('product_variants').delete().eq('product_id', id)

  } catch (cleanupError) {
    console.error('[deleteProduct] Error during manual cleanup:', cleanupError)
    // We continue to try deleting the product itself, as some cleanup might have failed but maybe cascade works?
  }

  const { error, count } = await supabase
    .from('products')
    .delete({ count: 'exact' })
    .eq('id', id)

  if (error) {
    console.error('[deleteProduct] Error deleting product:', error)
    throw error
  }

  console.log(`[deleteProduct] Deleted ${count} rows`)
  if (count === 0) {
    console.warn('[deleteProduct] No rows deleted. Check RLS or ID validity.')
    throw new Error("Product could not be deleted (Product not found or permission denied).")
  }

  return true
}

export async function deleteProductsBulk(ids: string[]) {
  const supabase = await createClient()
  console.log(`[deleteProductsBulk] Attempting to delete products: ${ids.join(', ')}`)

  // Manual Cleanup for Bulk
  try {
    await supabase.from('cart').delete().in('product_id', ids)
    await supabase.from('wishlist').delete().in('product_id', ids)
    await supabase.from('reviews').delete().in('product_id', ids)
    await supabase.from('order_items').update({ product_id: null, variant_id: null }).in('product_id', ids)
    await supabase.from('product_media').delete().in('product_id', ids)
    await supabase.from('inventory').delete().in('product_id', ids)
    await supabase.from('inventory_movements').delete().in('product_id', ids)
    // related_products is harder with .in(), skip or loop? 
    // We can do .or() with specific filters but for bulk it's messy.
    // Let's hope basic cleanup helps or loop ids.
    for (const id of ids) {
      await supabase.from('related_products').delete().or(`product_id.eq.${id},related_product_id.eq.${id}`)
    }
    await supabase.from('product_variants').delete().in('product_id', ids)

  } catch (e) {
    console.error('[deleteProductsBulk] Cleanup error', e)
  }

  const { error, count } = await supabase
    .from('products')
    .delete({ count: 'exact' })
    .in('id', ids)

  if (error) {
    console.error('[deleteProductsBulk] Error deleting products:', error)
    throw error
  }

  console.log(`[deleteProductsBulk] Deleted ${count} rows`)
  return true
}

export async function updateProductStatus(id: string, isActive: boolean) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('products')
    .update({ is_active: isActive })
    .eq('id', id)

  if (error) throw error
  return true
}

export async function updateProductsStatusBulk(ids: string[], isActive: boolean) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('products')
    .update({ is_active: isActive })
    .in('id', ids)

  if (error) throw error
  return true
}

export async function saveVariants(productId: string, variants: any[]) {
  const supabase = await createClient()

  // 1. Prepare records
  const records = variants.map((v) => ({
    id: v.id || undefined, // Preserve ID for existing variants
    product_id: productId,
    variant_attributes: v.variant_attributes,
    sku: v.sku,
    price_adjustment: v.price_adjustment,
    base_price: v.base_price,
    selling_price: v.selling_price,
    stock_quantity: v.stock_quantity,
    is_available: v.is_available ?? true,
  }))

  console.log('[saveVariants] Saving records:', JSON.stringify(records, null, 2))

  // 2. Split into existing (have id) and new (no id) variants
  //    Using 'id' for conflict on existing variants avoids JSONB comparison issues
  //    where key ordering in variant_attributes causes the conflict match to fail.
  const existingRecords = records.filter(r => r.id)
  const newRecords = records.filter(r => !r.id).map(({ id, ...rest }) => rest)

  let allUpserted: any[] = []

  // Update existing variants by primary key
  if (existingRecords.length > 0) {
    console.log('[saveVariants] Upserting', existingRecords.length, 'existing variants by id')
    const { data, error } = await supabase
      .from('product_variants')
      .upsert(existingRecords, { onConflict: 'id' })
      .select('id, variant_attributes')
    if (error) {
      console.error('[saveVariants] Error upserting existing variants:', error)
      throw error
    }
    if (data) allUpserted.push(...data)
  }

  // Insert new variants
  if (newRecords.length > 0) {
    console.log('[saveVariants] Inserting', newRecords.length, 'new variants')
    const { data, error } = await supabase
      .from('product_variants')
      .insert(newRecords)
      .select('id, variant_attributes')
    if (error) {
      console.error('[saveVariants] Error inserting new variants:', error)
      throw error
    }
    if (data) allUpserted.push(...data)
  }

  console.log('[saveVariants] Total saved:', allUpserted.length)

  // 3. Delete variants that are no longer present
  const allIds = allUpserted.map((r) => r.id)

  if (allIds.length === 0) {
    // No variants left — delete all for this product
    const { error: deleteError } = await supabase
      .from('product_variants')
      .delete()
      .eq('product_id', productId)
    if (deleteError) throw deleteError
    return []
  } else {
    // Delete any variant for this product NOT in the saved list
    const { error: deleteError } = await supabase
      .from('product_variants')
      .delete()
      .eq('product_id', productId)
      .not('id', 'in', `(${allIds.join(',')})`)

    if (deleteError) {
      console.error('[saveVariants] Error cleaning up old variants:', deleteError)
    }
    return allUpserted
  }
}

export async function saveProductMedia(productId: string, mediaItems: { url: string, variant_id?: string, media_type?: 'image' | 'video' }[]) {
  const supabase = await createClient()

  console.log(`[saveProductMedia] Starting for product ${productId}. Total items: ${mediaItems.length}`)

  // 1. Delete existing for now (simple replacement strategy for MVP)
  await deleteAllProductMedia(productId)
  console.log(`[saveProductMedia] Deleted existing media for ${productId}`)

  if (mediaItems.length === 0) {
    console.log(`[saveProductMedia] No new media to save for ${productId}`)
    return
  }

  // 2. Filter out exact duplicates (same url and same variant_id)
  const seen = new Set<string>()
  const uniqueItems = mediaItems.filter(item => {
    const key = `${item.url}|${item.variant_id || 'null'}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  if (uniqueItems.length < mediaItems.length) {
    console.warn(`[saveProductMedia] Filtered out ${mediaItems.length - uniqueItems.length} duplicate media records`)
  }

  const records = uniqueItems.map((item, index) => ({
    product_id: productId,
    url: item.url,
    variant_id: item.variant_id || null,
    alt_text: '',
    media_type: 'image', // DB column is media_type
    position: index
  }))

  console.log(`[saveProductMedia] Inserting ${records.length} records`)
  const { error } = await supabase
    .from('product_media')
    .insert(records)

  if (error) {
    console.error(`[saveProductMedia] Error inserting records:`, error)
    throw error
  }
  console.log(`[saveProductMedia] Successfully saved media for ${productId}`)
}

export async function deleteAllProductMedia(productId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('product_media')
    .delete()
    .eq('product_id', productId)

  if (error) throw error
}
