'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// ==========================================
// CART ACTIONS
// ==========================================

export async function addToCart(
  productId: string,
  variantId: string | null,
  quantity: number = 1
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Please login to add items to cart' }
    }

    // Check stock availability
    let stockData: { stock_quantity: number; is_available?: boolean; is_active?: boolean } | null = null
    
    if (variantId) {
      const { data, error } = await supabase
        .from('product_variants')
        .select('stock_quantity, is_available')
        .eq('id', variantId)
        .single()
      
      if (error || !data) {
        return { success: false, error: 'Variant not found' }
      }
      if (!data.is_available) {
        return { success: false, error: 'This variant is not available' }
      }
      stockData = data
    } else {
      const { data, error } = await supabase
        .from('products')
        .select('stock_quantity, is_active')
        .eq('id', productId)
        .single()
      
      if (error || !data) {
        return { success: false, error: 'Product not found' }
      }
      if (!data.is_active) {
        return { success: false, error: 'This product is not available' }
      }
      stockData = data
    }

    if (stockData.stock_quantity < quantity) {
      return { 
        success: false, 
        error: `Only ${stockData.stock_quantity} units available` 
      }
    }

    // Check if item already in cart
    let existingQuery = supabase
      .from('cart')
      .select('id, quantity')
      .eq('user_id', user.id)
      .eq('product_id', productId)

    if (variantId) {
      existingQuery = existingQuery.eq('variant_id', variantId)
    } else {
      existingQuery = existingQuery.is('variant_id', null)
    }

    const { data: existingItem } = await existingQuery.maybeSingle()

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity

      if (newQuantity > stockData.stock_quantity) {
        return { 
          success: false, 
          error: `Cannot add more. Only ${stockData.stock_quantity} units available` 
        }
      }

      const { error: updateError } = await supabase
        .from('cart')
        .update({ quantity: newQuantity, updated_at: new Date().toISOString() })
        .eq('id', existingItem.id)

      if (updateError) {
        return { success: false, error: 'Failed to update cart' }
      }
    } else {
      const { error: insertError } = await supabase
        .from('cart')
        .insert({
          user_id: user.id,
          product_id: productId,
          variant_id: variantId,
          quantity
        })

      if (insertError) {
        console.error('Cart insert error:', insertError)
        return { success: false, error: 'Failed to add to cart' }
      }
    }

    revalidatePath('/cart')
    return { success: true, message: 'Added to cart successfully' }

  } catch (error) {
    console.error('Add to cart error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

export async function updateCartItemQuantity(cartItemId: string, quantity: number) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    if (quantity <= 0) {
      return removeFromCart(cartItemId)
    }

    // Get cart item details
    const { data: cartItem } = await supabase
      .from('cart')
      .select('product_id, variant_id')
      .eq('id', cartItemId)
      .eq('user_id', user.id)
      .single()

    if (!cartItem) {
      return { success: false, error: 'Cart item not found' }
    }

    // Check stock
    let stockQuantity = 0
    if (cartItem.variant_id) {
      const { data } = await supabase
        .from('product_variants')
        .select('stock_quantity')
        .eq('id', cartItem.variant_id)
        .single()
      stockQuantity = data?.stock_quantity || 0
    } else {
      const { data } = await supabase
        .from('products')
        .select('stock_quantity')
        .eq('id', cartItem.product_id)
        .single()
      stockQuantity = data?.stock_quantity || 0
    }

    if (stockQuantity < quantity) {
      return { 
        success: false, 
        error: `Only ${stockQuantity} units available` 
      }
    }

    // Update quantity
    const { error } = await supabase
      .from('cart')
      .update({ quantity, updated_at: new Date().toISOString() })
      .eq('id', cartItemId)

    if (error) {
      return { success: false, error: 'Failed to update quantity' }
    }

    revalidatePath('/cart')
    return { success: true }

  } catch (error) {
    console.error('Update cart error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

export async function removeFromCart(cartItemId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    const { error } = await supabase
      .from('cart')
      .delete()
      .eq('id', cartItemId)
      .eq('user_id', user.id)

    if (error) {
      return { success: false, error: 'Failed to remove item' }
    }

    revalidatePath('/cart')
    return { success: true }

  } catch (error) {
    console.error('Remove from cart error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

export async function clearCart() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    const { error } = await supabase
      .from('cart')
      .delete()
      .eq('user_id', user.id)

    if (error) {
      return { success: false, error: 'Failed to clear cart' }
    }

    revalidatePath('/cart')
    return { success: true }

  } catch (error) {
    console.error('Clear cart error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

export async function getCartWithDetails() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { items: [], subtotal: 0, totalItems: 0 }
    }

    const { data: cartItems, error } = await supabase
      .from('cart')
      .select(`
        id,
        quantity,
        product:products!inner (
          id,
          name,
          slug,
          selling_price,
          base_price,
          stock_quantity,
          is_active,
          tax_rate
        ),
        variant:product_variants (
          id,
          sku,
          variant_attributes,
          price_adjustment,
          stock_quantity,
          is_available
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error || !cartItems || cartItems.length === 0) {
      return { items: [], subtotal: 0, totalItems: 0 }
    }

    // Get product media
    const productIds = cartItems.map(item => (item.product as any).id)
    const { data: mediaData } = await supabase
      .from('product_media')
      .select('product_id, variant_id, url, media_type, is_featured')
      .in('product_id', productIds)
      .order('position', { ascending: true })

    // Process items with details
    const itemsWithMedia = cartItems.map(item => {
      const product = item.product as any
      const variant = item.variant as any
      
      const productMedia = mediaData?.filter(m => 
        m.product_id === product.id && 
        (variant ? m.variant_id === variant.id : !m.variant_id)
      ) || []

      const featuredImage = productMedia.find(m => m.is_featured) || productMedia[0]

      const price = variant 
        ? product.selling_price + (variant.price_adjustment || 0)
        : product.selling_price

      const availableStock = variant 
        ? variant.stock_quantity 
        : product.stock_quantity

      return {
        id: item.id,
        productId: product.id,
        variantId: variant?.id || null,
        name: product.name,
        slug: product.slug,
        sku: variant?.sku || null,
        variantAttributes: variant?.variant_attributes || null,
        price,
        basePrice: product.base_price,
        quantity: item.quantity,
        image: featuredImage?.url || null,
        availableStock,
        taxRate: product.tax_rate || 0
      }
    })

    const subtotal = itemsWithMedia.reduce((acc, item) => 
      acc + (item.price * item.quantity), 0
    )

    const totalItems = itemsWithMedia.reduce((acc, item) => 
      acc + item.quantity, 0
    )

    return { 
      items: itemsWithMedia, 
      subtotal, 
      totalItems 
    }

  } catch (error) {
    console.error('Get cart error:', error)
    return { items: [], subtotal: 0, totalItems: 0 }
  }
}

// ==========================================
// COUPON VALIDATION
// ==========================================

export async function validateCoupon(code: string, subtotal: number) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: coupon, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .single()

    if (error || !coupon) {
      return { valid: false, error: 'Invalid coupon code' }
    }

    // Check expiry
    if (coupon.expiry_at && new Date(coupon.expiry_at) < new Date()) {
      return { valid: false, error: 'Coupon has expired' }
    }

    // Check usage limit
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      return { valid: false, error: 'Coupon usage limit reached' }
    }

    // Check user usage (if logged in)
    if (user) {
      const { count } = await supabase
        .from('coupon_usage')
        .select('id', { count: 'exact', head: true })
        .eq('coupon_id', coupon.id)
        .eq('user_id', user.id)

      if (count && count > 0) {
        return { valid: false, error: 'You have already used this coupon' }
      }
    }

    // Check minimum order value
    if (coupon.min_order_value && subtotal < coupon.min_order_value) {
      return { 
        valid: false, 
        error: `Minimum order value of ₹${coupon.min_order_value} required` 
      }
    }

    // Calculate discount
    let discount = 0
    if (coupon.discount_type === 'flat') {
      discount = coupon.value
    } else if (coupon.discount_type === 'percent') {
      discount = (subtotal * coupon.value) / 100
      if (coupon.max_discount) {
        discount = Math.min(discount, coupon.max_discount)
      }
    }

    return {
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discount,
        type: coupon.discount_type
      }
    }

  } catch (error) {
    console.error('Validate coupon error:', error)
    return { valid: false, error: 'Failed to validate coupon' }
  }
}

// ==========================================
// SHIPPING CALCULATION
// ==========================================

export async function calculateShippingCost(pincode: string, subtotal: number) {
  try {
    const supabase = await createClient()
    
    // Get settings
    const { data: settings } = await supabase
      .from('settings')
      .select('key, value')
      .in('key', ['free_shipping_threshold', 'default_shipping_cost'])
    
    const settingsMap = settings?.reduce((acc, s) => {
      acc[s.key] = s.value
      return acc
    }, {} as Record<string, any>) || {}

    const freeShippingThreshold = settingsMap.free_shipping_threshold || 999
    const defaultShippingCost = settingsMap.default_shipping_cost || 99

    if (subtotal >= freeShippingThreshold) {
      return { shippingCost: 0, isFreeShipping: true }
    }

    // Check serviceability with BlueDart
    const { checkServiceability } = await import('@/lib/bluedart')
    const serviceability = await checkServiceability(pincode)
    
    if (!serviceability.available) {
      return { 
        shippingCost: 0, 
        error: 'Delivery not available to this pincode' 
      }
    }

    return { 
      shippingCost: defaultShippingCost, 
      isFreeShipping: false,
      estimatedDelivery: serviceability.expected_delivery
    }

  } catch (error) {
    console.error('Shipping calculation error:', error)
    return { shippingCost: 99, isFreeShipping: false }
  }
}
