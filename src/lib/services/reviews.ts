"use server"

import { createClient } from '@/utils/supabase/server'

export interface Review {
  id: string
  product_id: string
  user_id: string
  order_id?: string
  rating: number
  title?: string
  comment?: string
  images?: string[]
  is_verified_purchase: boolean
  is_approved: boolean
  helpful_count: number
  created_at: string
  updated_at: string
  user?: {
    full_name: string
    profile_image_url?: string
  }
  product?: {
    name: string
    slug: string
  }
}

export interface ReviewStats {
  averageRating: number
  totalReviews: number
  ratingDistribution: { [key: number]: number }
}

// ==========================================
// GET REVIEWS
// ==========================================

export async function getProductReviews(productId: string, options?: {
  limit?: number
  offset?: number
  sortBy?: 'newest' | 'highest' | 'lowest' | 'helpful'
}) {
  const supabase = await createClient()
  
  let query = supabase
    .from('reviews')
    .select(`
      *,
      user:users(full_name, profile_image_url)
    `, { count: 'exact' })
    .eq('product_id', productId)
    .eq('is_approved', true)
  
  // Sort
  switch (options?.sortBy) {
    case 'highest':
      query = query.order('rating', { ascending: false })
      break
    case 'lowest':
      query = query.order('rating', { ascending: true })
      break
    case 'helpful':
      query = query.order('helpful_count', { ascending: false })
      break
    default:
      query = query.order('created_at', { ascending: false })
  }
  
  if (options?.limit) {
    query = query.limit(options.limit)
  }
  
  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 10) - 1)
  }
  
  const { data, error, count } = await query
  
  if (error) {
    console.error('Error fetching reviews:', error)
    return { data: [], count: 0 }
  }
  
  return { data: data as Review[], count: count || 0 }
}

export async function getProductReviewStats(productId: string): Promise<ReviewStats> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('reviews')
    .select('rating')
    .eq('product_id', productId)
    .eq('is_approved', true)
  
  if (error || !data || data.length === 0) {
    return { averageRating: 0, totalReviews: 0, ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } }
  }
  
  const totalReviews = data.length
  const sumRatings = data.reduce((sum, r) => sum + r.rating, 0)
  const averageRating = Math.round((sumRatings / totalReviews) * 10) / 10
  
  const ratingDistribution: { [key: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  data.forEach(r => {
    ratingDistribution[r.rating] = (ratingDistribution[r.rating] || 0) + 1
  })
  
  return { averageRating, totalReviews, ratingDistribution }
}

// ==========================================
// CREATE REVIEW
// ==========================================

export async function createReview(
  productId: string,
  userId: string,
  rating: number,
  options?: {
    title?: string
    comment?: string
    images?: string[]
    orderId?: string
  }
) {
  const supabase = await createClient()
  
  if (rating < 1 || rating > 5) {
    throw new Error('Rating must be between 1 and 5')
  }
  
  // Check if user already reviewed this product
  const { data: existing } = await supabase
    .from('reviews')
    .select('id')
    .eq('product_id', productId)
    .eq('user_id', userId)
    .single()
  
  if (existing) {
    throw new Error('You have already reviewed this product')
  }
  
  // Check if verified purchase (delivered order containing this product)
  const { data: orderItem } = await supabase
    .from('order_items')
    .select('id, orders!inner(user_id, order_status)')
    .eq('product_id', productId)
    .eq('orders.user_id', userId)
    .eq('orders.order_status', 'delivered')
    .limit(1)
    .maybeSingle()
  
  if (!orderItem) {
    throw new Error('You can only review products you have purchased and received')
  }
  
  const isVerified = true 
  
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      product_id: productId,
      user_id: userId,
      order_id: options?.orderId,
      rating,
      title: options?.title,
      comment: options?.comment,
      images: options?.images,
      is_verified_purchase: isVerified,
      is_approved: false // Requires moderation
    })
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function updateReview(
  reviewId: string,
  userId: string,
  data: {
    rating?: number
    title?: string
    comment?: string
    images?: string[]
  }
) {
  const supabase = await createClient()
  
  if (data.rating && (data.rating < 1 || data.rating > 5)) {
    throw new Error('Rating must be between 1 and 5')
  }
  
  const { error } = await supabase
    .from('reviews')
    .update({
      ...data,
      is_approved: false, // Re-moderation required after edit
      updated_at: new Date().toISOString()
    })
    .eq('id', reviewId)
    .eq('user_id', userId)
  
  if (error) throw error
  return true
}

export async function deleteReview(reviewId: string, userId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('reviews')
    .delete()
    .eq('id', reviewId)
    .eq('user_id', userId)
  
  if (error) throw error
  return true
}

// ==========================================
// ADMIN MODERATION
// ==========================================

export async function getPendingReviews() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('reviews')
    .select(`
      *,
      user:users(full_name, email),
      product:products(name, slug)
    `)
    .eq('is_approved', false)
    .order('created_at', { ascending: false })
  
  if (error) return []
  return data as Review[]
}

export async function approveReview(reviewId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('reviews')
    .update({ is_approved: true })
    .eq('id', reviewId)
  
  if (error) throw error
  return true
}

export async function rejectReview(reviewId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('reviews')
    .delete()
    .eq('id', reviewId)
  
  if (error) throw error
  return true
}

// ==========================================
// HELPFUL VOTES
// ==========================================

export async function markReviewHelpful(reviewId: string, userId: string) {
  const supabase = await createClient()
  
  // Check if already voted
  const { data: existing } = await supabase
    .from('review_votes')
    .select('id')
    .eq('review_id', reviewId)
    .eq('user_id', userId)
    .single()
  
  if (existing) {
    throw new Error('You have already voted on this review')
  }
  
  // Add vote
  await supabase.from('review_votes').insert({
    review_id: reviewId,
    user_id: userId,
    is_helpful: true
  })
  
  // Increment counter
  await supabase.rpc('increment_review_helpful', { review_id: reviewId })
  
  return true
}

// ==========================================
// USER REVIEWS
// ==========================================

export async function getUserReviews(userId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('reviews')
    .select(`
      *,
      product:products(name, slug)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  
  if (error) return []
  return data as Review[]
}

export async function canUserReview(userId: string, productId: string) {
  const supabase = await createClient()
  
  // Check if already reviewed
  const { data: existing } = await supabase
    .from('reviews')
    .select('id')
    .eq('product_id', productId)
    .eq('user_id', userId)
    .single()
  
  if (existing) return { canReview: false, reason: 'Already reviewed' }
  
  // Check if purchased and delivered
  const { data: order } = await supabase
    .from('order_items')
    .select('orders!inner(user_id, order_status)')
    .eq('product_id', productId)
    .eq('orders.user_id', userId)
    .eq('orders.order_status', 'delivered')
    .single()
  
  if (!order) return { canReview: true, reason: 'Not verified purchase', isVerified: false }
  
  return { canReview: true, isVerified: true }
}
