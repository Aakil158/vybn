'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import {
  getProductReviews,
  getProductReviewStats,
  createReview as createReviewService,
  approveReview as approveReviewService,
  rejectReview as rejectReviewService,
  markReviewHelpful as markReviewHelpfulService,
  getPendingReviews,
  getUserReviews,
  canUserReview
} from '@/lib/services/reviews'

// ==========================================
// REVIEW ACTIONS (Server Actions wrapping services)
// ==========================================

export async function getReviews(productId: string, options?: {
  limit?: number
  offset?: number
  sortBy?: 'newest' | 'highest' | 'lowest' | 'helpful'
}) {
  try {
    const result = await getProductReviews(productId, options)
    return { success: true, ...result }
  } catch (error) {
    console.error('Get reviews error:', error)
    return { success: false, data: [], count: 0 }
  }
}

export async function getReviewStats(productId: string) {
  try {
    const stats = await getProductReviewStats(productId)
    return { success: true, stats }
  } catch (error) {
    console.error('Get review stats error:', error)
    return { 
      success: false, 
      stats: { averageRating: 0, totalReviews: 0, ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } }
    }
  }
}

export async function submitReview(
  productId: string,
  rating: number,
  options?: {
    title?: string
    comment?: string
    images?: string[]
    orderId?: string
  }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Please login to submit a review' }
    }

    // Validate rating
    if (rating < 1 || rating > 5) {
      return { success: false, error: 'Rating must be between 1 and 5' }
    }

    const review = await createReviewService(productId, user.id, rating, options)
    
    revalidatePath(`/products`)
    
    return { 
      success: true, 
      message: 'Review submitted! It will be visible after moderation.',
      review 
    }

  } catch (error: any) {
    console.error('Submit review error:', error)
    return { success: false, error: error.message || 'Failed to submit review' }
  }
}

export async function checkCanReview(productId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { canReview: false, reason: 'Login required', isVerified: false }
    }

    return await canUserReview(user.id, productId)

  } catch (error) {
    console.error('Check can review error:', error)
    return { canReview: false, reason: 'Error checking', isVerified: false }
  }
}

export async function voteHelpful(reviewId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Please login to vote' }
    }

    await markReviewHelpfulService(reviewId, user.id)
    
    return { success: true }

  } catch (error: any) {
    console.error('Vote helpful error:', error)
    return { success: false, error: error.message || 'Failed to vote' }
  }
}

export async function getMyReviews() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, reviews: [] }
    }

    const reviews = await getUserReviews(user.id)
    return { success: true, reviews }

  } catch (error) {
    console.error('Get my reviews error:', error)
    return { success: false, reviews: [] }
  }
}

// ==========================================
// ADMIN ACTIONS
// ==========================================

export async function getPendingReviewsList() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, reviews: [] }
    }

    // Check if admin
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userData?.role !== 'admin') {
      return { success: false, error: 'Unauthorized', reviews: [] }
    }

    const reviews = await getPendingReviews()
    return { success: true, reviews }

  } catch (error) {
    console.error('Get pending reviews error:', error)
    return { success: false, reviews: [] }
  }
}

export async function approveReviewAction(reviewId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    // Check if admin
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userData?.role !== 'admin') {
      return { success: false, error: 'Unauthorized' }
    }

    await approveReviewService(reviewId)
    
    revalidatePath('/admin/reviews')
    return { success: true }

  } catch (error) {
    console.error('Approve review error:', error)
    return { success: false, error: 'Failed to approve review' }
  }
}

export async function rejectReviewAction(reviewId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    // Check if admin
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userData?.role !== 'admin') {
      return { success: false, error: 'Unauthorized' }
    }

    await rejectReviewService(reviewId)
    
    revalidatePath('/admin/reviews')
    return { success: true }

  } catch (error) {
    console.error('Reject review error:', error)
    return { success: false, error: 'Failed to reject review' }
  }
}
