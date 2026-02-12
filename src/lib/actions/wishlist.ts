'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import {
  getWishlistItems,
  addToWishlist as addToWishlistService,
  removeFromWishlist as removeFromWishlistService,
  toggleWishlist as toggleWishlistService,
  getWishlistProductIds,
  isInWishlist
} from '@/lib/services/wishlist'

// ==========================================
// WISHLIST ACTIONS (Server Actions wrapping services)
// ==========================================

export async function getWishlist() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Please login to view wishlist', items: [] }
    }

    const items = await getWishlistItems(user.id)
    return { success: true, items }

  } catch (error) {
    console.error('Get wishlist error:', error)
    return { success: false, error: 'Failed to get wishlist', items: [] }
  }
}

export async function addWishlistItem(productId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Please login to add items to wishlist' }
    }

    const result = await addToWishlistService(user.id, productId)
    
    if (!result) {
      return { success: false, error: 'Failed to add to wishlist' }
    }

    revalidatePath('/wishlist')
    return { success: true, message: 'Added to wishlist' }

  } catch (error) {
    console.error('Add to wishlist error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

export async function removeWishlistItem(productId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    const result = await removeFromWishlistService(user.id, productId)
    
    if (!result) {
      return { success: false, error: 'Failed to remove from wishlist' }
    }

    revalidatePath('/wishlist')
    return { success: true }

  } catch (error) {
    console.error('Remove from wishlist error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

export async function toggleWishlistItem(productId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Please login to add items to wishlist', added: false }
    }

    const result = await toggleWishlistService(user.id, productId)
    
    revalidatePath('/wishlist')
    return { 
      success: true, 
      added: result.added,
      message: result.added ? 'Added to wishlist' : 'Removed from wishlist'
    }

  } catch (error) {
    console.error('Toggle wishlist error:', error)
    return { success: false, error: 'Something went wrong', added: false }
  }
}

export async function getWishlistStatus(productIds: string[]) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return {}
    }

    const wishlistIds = await getWishlistProductIds(user.id)
    
    const status: Record<string, boolean> = {}
    productIds.forEach(id => {
      status[id] = wishlistIds.includes(id)
    })

    return status

  } catch (error) {
    console.error('Get wishlist status error:', error)
    return {}
  }
}

export async function checkIsInWishlist(productId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return false
    }

    return await isInWishlist(user.id, productId)

  } catch (error) {
    console.error('Check wishlist error:', error)
    return false
  }
}

// ==========================================
// MOVE WISHLIST ITEM TO CART
// ==========================================

export async function moveToCart(productId: string, variantId?: string | null) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Please login' }
    }

    // Import cart action
    const { addToCart } = await import('./cart')
    
    // Add to cart
    const cartResult = await addToCart(productId, variantId || null, 1)
    
    if (!cartResult.success) {
      return cartResult
    }

    // Remove from wishlist
    await removeFromWishlistService(user.id, productId)
    
    revalidatePath('/wishlist')
    revalidatePath('/cart')
    
    return { success: true, message: 'Moved to cart' }

  } catch (error) {
    console.error('Move to cart error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}
