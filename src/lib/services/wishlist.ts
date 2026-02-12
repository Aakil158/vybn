"use server"

import { createClient } from '@/utils/supabase/server'
import { Product } from '@/lib/types/product'

export async function getWishlistItems(userId: string): Promise<Product[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('wishlist')
    .select(`
      product:products(
        *,
        category:categories(*),
        images:product_media(*)
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching wishlist:', error)
    return []
  }

  // Extract products from the nested structure and filter nulls
  // Using 'any' because Supabase's nested query returns a complex structure
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const products = (data || [])
    .map((item: any) => item.product as Product | null)
    .filter((product): product is Product => product !== null)
  
  return products
}

export async function addToWishlist(userId: string, productId: string): Promise<boolean> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('wishlist')
    .upsert({
      user_id: userId,
      product_id: productId,
    }, {
      onConflict: 'user_id,product_id'
    })

  if (error) {
    console.error('Error adding to wishlist:', error)
    return false
  }

  return true
}

export async function removeFromWishlist(userId: string, productId: string): Promise<boolean> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('wishlist')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId)

  if (error) {
    console.error('Error removing from wishlist:', error)
    return false
  }

  return true
}

export async function isInWishlist(userId: string, productId: string): Promise<boolean> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('wishlist')
    .select('id')
    .eq('user_id', userId)
    .eq('product_id', productId)
    .single()

  if (error || !data) {
    return false
  }

  return true
}

export async function getWishlistProductIds(userId: string): Promise<string[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('wishlist')
    .select('product_id')
    .eq('user_id', userId)

  if (error) {
    console.error('Error fetching wishlist product IDs:', error)
    return []
  }

  return data.map(item => item.product_id)
}

export async function toggleWishlist(userId: string, productId: string): Promise<{ added: boolean }> {
  const isInList = await isInWishlist(userId, productId)
  
  if (isInList) {
    await removeFromWishlist(userId, productId)
    return { added: false }
  } else {
    await addToWishlist(userId, productId)
    return { added: true }
  }
}
