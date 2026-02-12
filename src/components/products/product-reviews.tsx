"use client"

import { useState } from 'react'
import { Star, ThumbsUp, User, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { format } from 'date-fns'

interface Review {
  id: string
  rating: number
  title?: string
  comment?: string
  images?: string[]
  is_verified_purchase: boolean
  helpful_count: number
  created_at: string
  user?: {
    full_name: string
    profile_image_url?: string
  }
}

interface ReviewStats {
  averageRating: number
  totalReviews: number
  ratingDistribution: { [key: number]: number }
}

interface ProductReviewsProps {
  reviews: Review[]
  stats: ReviewStats
  onLoadMore?: () => void
  onMarkHelpful?: (reviewId: string) => void
  hasMore?: boolean
  loading?: boolean
}

export default function ProductReviews({
  reviews,
  stats,
  onLoadMore,
  onMarkHelpful,
  hasMore = false,
  loading = false
}: ProductReviewsProps) {
  const [expandedReviews, setExpandedReviews] = useState<Set<string>>(new Set())

  function toggleExpand(id: string) {
    const newSet = new Set(expandedReviews)
    if (newSet.has(id)) {
      newSet.delete(id)
    } else {
      newSet.add(id)
    }
    setExpandedReviews(newSet)
  }

  function renderStars(rating: number, size = 'sm') {
    const sizeClass = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClass} ${
              star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Stats Summary */}
      <div className="flex flex-col md:flex-row gap-8">
        {/* Overall Rating */}
        <div className="text-center md:text-left md:w-48">
          <div className="text-5xl font-black">{stats.averageRating || '–'}</div>
          <div className="mt-2">{renderStars(Math.round(stats.averageRating), 'md')}</div>
          <p className="text-sm text-muted-foreground mt-1">
            Based on {stats.totalReviews} review{stats.totalReviews !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Rating Distribution */}
        <div className="flex-1 space-y-2">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = stats.ratingDistribution[rating] || 0
            const percentage = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0
            return (
              <div key={rating} className="flex items-center gap-2">
                <span className="w-8 text-sm text-muted-foreground">{rating}★</span>
                <Progress value={percentage} className="flex-1 h-2" />
                <span className="w-8 text-sm text-muted-foreground text-right">{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
          <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No reviews yet</p>
          <p className="text-sm">Be the first to review this product!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {reviews.map((review) => {
            const isExpanded = expandedReviews.has(review.id)
            const isLongComment = (review.comment?.length || 0) > 300

            return (
              <div key={review.id} className="border-b pb-6 last:border-0">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                      {review.user?.profile_image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={review.user.profile_image_url} 
                          alt="" 
                          className="w-full h-full rounded-full object-cover" 
                        />
                      ) : (
                        <User className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{review.user?.full_name || 'Anonymous'}</span>
                        {review.is_verified_purchase && (
                          <Badge variant="secondary" className="text-xs">
                            <CheckCircle className="h-3 w-3 mr-1" /> Verified Purchase
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        {renderStars(review.rating)}
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(review.created_at), 'dd MMM yyyy')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="mt-3 ml-13 pl-13">
                  {review.title && <h4 className="font-medium mb-1">{review.title}</h4>}
                  {review.comment && (
                    <p className="text-sm text-muted-foreground">
                      {isLongComment && !isExpanded
                        ? `${review.comment.substring(0, 300)}...`
                        : review.comment}
                    </p>
                  )}
                  {isLongComment && (
                    <Button
                      variant="link"
                      size="sm"
                      className="px-0 h-auto mt-1"
                      onClick={() => toggleExpand(review.id)}
                    >
                      {isExpanded ? (
                        <>Show less <ChevronUp className="h-3 w-3 ml-1" /></>
                      ) : (
                        <>Read more <ChevronDown className="h-3 w-3 ml-1" /></>
                      )}
                    </Button>
                  )}

                  {/* Images */}
                  {review.images && review.images.length > 0 && (
                    <div className="flex gap-2 mt-3">
                      {review.images.map((img, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={i}
                          src={img}
                          alt={`Review image ${i + 1}`}
                          className="w-20 h-20 object-cover rounded-lg border cursor-pointer hover:opacity-80"
                        />
                      ))}
                    </div>
                  )}

                  {/* Helpful */}
                  <div className="mt-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-muted-foreground hover:text-foreground"
                      onClick={() => onMarkHelpful?.(review.id)}
                    >
                      <ThumbsUp className="h-3 w-3 mr-1" />
                      Helpful ({review.helpful_count})
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Load More */}
      {hasMore && (
        <div className="text-center">
          <Button variant="outline" onClick={onLoadMore} disabled={loading}>
            {loading ? 'Loading...' : 'Load More Reviews'}
          </Button>
        </div>
      )}
    </div>
  )
}
