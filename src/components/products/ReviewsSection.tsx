"use client"

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Star, MessageSquare, Trash2, Edit3, CheckCircle, AlertCircle, Loader2, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { 
  getProductReviews, 
  getProductReviewStats, 
  canUserReview, 
  createReview, 
  updateReview, 
  deleteReview,
  Review,
  ReviewStats
} from '@/lib/services/reviews'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

interface ReviewsSectionProps {
  productId: string
}

export function ReviewsSection({ productId }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [stats, setStats] = useState<ReviewStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [canReview, setCanReview] = useState(false)
  const [isVerified, setIsVerified] = useState(false)
  
  // Form state
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const supabase = createClient()

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [reviewsData, statsData] = await Promise.all([
        getProductReviews(productId),
        getProductReviewStats(productId)
      ])
      setReviews(reviewsData.data)
      setStats(statsData)

      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        const check = await canUserReview(user.id, productId)
        setCanReview(check.canReview)
        setIsVerified(check.isVerified || false)
        
        // If user already reviewed, check if we should allow editing
        const userReview = reviewsData.data.find(r => r.user_id === user.id)
        if (userReview) {
            // They can't "create" but they can manage
        }
      }
    } catch (error) {
      console.error('Error loading reviews:', error)
    } finally {
      setLoading(false)
    }
  }, [productId, supabase.auth])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setSubmitting(true)
    try {
      if (isEditing && editId) {
        await updateReview(editId, user.id, { rating, title, comment })
        toast.success('Review updated! It will be visible after moderation.')
      } else {
        await createReview(productId, user.id, rating, { title, comment })
        toast.success('Review submitted! It will be visible after moderation.')
      }
      
      setShowForm(false)
      setIsEditing(false)
      setEditId(null)
      setTitle('')
      setComment('')
      loadData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (review: Review) => {
    setRating(review.rating)
    setTitle(review.title || '')
    setComment(review.comment || '')
    setEditId(review.id)
    setIsEditing(true)
    setShowForm(true)
    // Scroll to form
    document.getElementById('review-form')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleDelete = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete your review?')) return
    
    try {
      await deleteReview(reviewId, user?.id)
      toast.success('Review deleted')
      loadData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete review')
    }
  }

  if (loading && reviews.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-12 py-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
        {/* Stats Summary */}
        <div className="md:col-span-4 space-y-6">
          <h2 className="text-2xl font-bold uppercase tracking-tight">Customer Reviews</h2>
          
          {stats && stats.totalReviews > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="text-5xl font-black">{stats.averageRating}</div>
                <div className="space-y-1">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "h-5 w-5",
                          star <= Math.round(stats.averageRating) ? "fill-yellow-400 text-yellow-400" : "text-gray-200"
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">{stats.totalReviews} total reviews</p>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                {[5, 4, 3, 2, 1].map((rating) => (
                  <div key={rating} className="flex items-center gap-3 text-sm">
                    <span className="w-3 font-medium">{rating}</span>
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-yellow-400 transition-all duration-500" 
                        style={{ width: `${(stats.ratingDistribution[rating] / stats.totalReviews) * 100}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-muted-foreground">
                      {Math.round((stats.ratingDistribution[rating] / stats.totalReviews) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center bg-gray-50 rounded-2xl border border-dashed">
              <MessageSquare className="h-8 w-8 mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-muted-foreground">No reviews yet for this product.</p>
            </div>
          )}

          <div className="pt-4">
            {user ? (
              canReview ? (
                !showForm && (
                  <Button 
                    className="w-full uppercase font-bold tracking-widest h-12"
                    onClick={() => setShowForm(true)}
                  >
                    Write a Review
                  </Button>
                )
              ) : (
                <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl flex gap-3 text-sm text-orange-800">
                  <CheckCircle className="h-5 w-5 shrink-0" />
                  <p>Only verified purchasers who have received the product can leave a review.</p>
                </div>
              )
            ) : (
              <div className="p-4 bg-gray-50 border rounded-xl flex gap-3 text-sm">
                <AlertCircle className="h-5 w-5 shrink-0 text-muted-foreground" />
                <p>Please <Button variant="link" className="p-0 h-auto font-bold" onClick={() => window.location.href = '/login'}>log in</Button> to leave a review.</p>
              </div>
            )}
          </div>
        </div>

        {/* Reviews List */}
        <div className="md:col-span-8 flex flex-col gap-8">
          {/* Review Form */}
          {showForm && (
            <div id="review-form" className="bg-gray-50 p-8 rounded-2xl border border-gray-200 animate-in fade-in slide-in-from-top-4 duration-500">
              <h3 className="text-xl font-bold mb-6 uppercase tracking-tight">
                {isEditing ? 'Edit Your Review' : 'Share Your Experience'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="hover:scale-110 transition-transform"
                      >
                        <Star
                          className={cn(
                            "h-8 w-8",
                            star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Title</label>
                  <Input 
                    placeholder="Briefly summarize your review" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Your Review</label>
                  <Textarea 
                    placeholder="Tell us what you liked or disliked..." 
                    className="min-h-[120px] bg-white"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <Button type="submit" disabled={submitting} className="flex-1 uppercase font-bold tracking-widest h-12">
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    {isEditing ? 'Update Review' : 'Submit Review'}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => {
                        setShowForm(false)
                        setIsEditing(false)
                        setEditId(null)
                    }}
                    disabled={submitting}
                    className="uppercase font-bold tracking-widest h-12"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          <div className="space-y-8 divide-y">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <div key={review.id} className="pt-8 first:pt-0 group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-400 overflow-hidden shrink-0">
                        {review.user?.profile_image_url ? (
                          <img src={review.user.profile_image_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          review.user?.full_name?.charAt(0) || 'U'
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{review.user?.full_name || 'Anonymous'}</span>
                          {review.is_verified_purchase && (
                            <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-100 font-bold text-[10px] py-0">
                              <CheckCircle className="h-3 w-3 mr-1" /> VERIFIED
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={cn(
                                  "h-3 w-3",
                                  star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"
                                )}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(review.created_at), 'MMM d, yyyy')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {user?.id === review.user_id && (
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(review)}>
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(review.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 ml-16">
                    {review.title && <h4 className="font-bold text-lg">{review.title}</h4>}
                    <p className="text-muted-foreground text-sm leading-relaxed">{review.comment}</p>
                    
                    {review.images && review.images.length > 0 && (
                      <div className="flex gap-2 pt-4">
                        {review.images.map((img, i) => (
                          <div key={i} className="w-20 h-20 rounded-xl overflow-hidden border bg-gray-50 cursor-zoom-in">
                            <img src={img} alt="" className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              !loading && (
                <div className="py-12 text-center text-muted-foreground flex flex-col items-center gap-3">
                  <MessageSquare className="h-12 w-12 text-gray-200" />
                  <p>Be the first to share your thoughts on this product!</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
