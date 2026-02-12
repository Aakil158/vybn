"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { CheckCircle, XCircle, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { DataTable } from '@/components/ui/data-table'
import { columns, Review } from '@/components/admin/reviews/columns'
import { DataTableFacetedFilter } from '@/components/ui/data-table-faceted-filter'

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedReview, setSelectedReview] = useState<Review | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchReviews()
  }, [])

  async function fetchReviews() {
    setLoading(true)
    const { data } = await supabase
      .from('reviews')
      .select(`
        *,
        user:users(full_name, email),
        product:products(name, slug)
      `)
      .order('created_at', { ascending: false })
    
    setReviews(data || [])
    setLoading(false)
  }

  async function handleApprove(id: string) {
    const { error } = await supabase
      .from('reviews')
      .update({ is_approved: true })
      .eq('id', id)
    
    if (error) {
      toast.error('Failed to approve review')
    } else {
      toast.success('Review approved')
      fetchReviews()
      setDetailOpen(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this review? This cannot be undone.')) return
    
    const { error } = await supabase
      .from('reviews')
      .delete()
      .eq('id', id)
    
    if (error) {
      toast.error('Failed to reject review')
    } else {
      toast.success('Review deleted')
      fetchReviews()
      setDetailOpen(false)
    }
  }

  function openDetail(review: Review) {
    setSelectedReview(review)
    setDetailOpen(true)
  }

  function renderStars(rating: number) {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="container p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-widest">Review Moderation</h1>
          <p className="text-muted-foreground">Manage customer reviews.</p>
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={reviews} 
        searchKey="user_full_name" // Use customer name for search
        filters={[
            {
                columnId: 'is_approved',
                title: 'Status',
                options: [
                    { label: 'Pending', value: 'pending' },
                    { label: 'Approved', value: 'approved' },
                ]
            }
        ]}
        meta={{
            viewReview: openDetail,
            approveReview: handleApprove,
            deleteReview: handleDelete
        }}
      />
      
      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Review Details</DialogTitle>
          </DialogHeader>
          {selectedReview && (
            <div className="space-y-4">
              {/* ... same detail content ... */}
              <div>
                <p className="text-sm text-muted-foreground">Product</p>
                <p className="font-medium">{selectedReview.product?.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Customer</p>
                <p className="font-medium">{selectedReview.user?.full_name}</p>
                <p className="text-sm text-muted-foreground">{selectedReview.user?.email}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Rating</p>
                <div className="flex items-center gap-2">
                  {renderStars(selectedReview.rating)}
                  {selectedReview.is_verified_purchase && (
                    <Badge variant="secondary">Verified Purchase</Badge>
                  )}
                </div>
              </div>
              {selectedReview.title && (
                <div>
                  <p className="text-sm text-muted-foreground">Title</p>
                  <p className="font-medium">{selectedReview.title}</p>
                </div>
              )}
              {selectedReview.comment && (
                <div>
                  <p className="text-sm text-muted-foreground">Review</p>
                  <p className="text-sm">{selectedReview.comment}</p>
                </div>
              )}
              {selectedReview.images && selectedReview.images.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Images</p>
                  <div className="flex gap-2">
                    {selectedReview.images.map((img, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={img} alt="" className="w-20 h-20 object-cover rounded-lg border" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" className="text-destructive" onClick={() => handleDelete(selectedReview!.id)}>
              <XCircle className="h-4 w-4 mr-1" /> Delete
            </Button>
            {!selectedReview?.is_approved && (
                <Button onClick={() => handleApprove(selectedReview!.id)}>
                <CheckCircle className="h-4 w-4 mr-1" /> Approve
                </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
