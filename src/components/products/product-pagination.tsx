'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  totalPages: number
  currentPage: number
}

export function ProductPagination({ totalPages, currentPage }: PaginationProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const createPageURL = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', pageNumber.toString())
    return `/products?${params.toString()}`
  }

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return
    router.push(createPageURL(page))
  }

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = []
    const maxVisiblePages = 5 // Adjust as needed

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Always show first page
      pages.push(1)

      if (currentPage > 3) {
        pages.push('...')
      }

      // Show pages around current page
      let start = Math.max(2, currentPage - 1)
      let end = Math.min(totalPages - 1, currentPage + 1)

      // Adjust if at the very beginning or end to keep consistent number of buttons if desired
      if (currentPage < 3) {
        end = 4 // 1, 2, 3, 4 ... N
      }
      if (currentPage > totalPages - 2) {
        start = totalPages - 3 
      }

      for (let i = start; i <= end; i++) {
        if (i > 1 && i < totalPages) {
           pages.push(i)
        }
      }

      if (currentPage < totalPages - 2) {
        pages.push('...')
      }

      // Always show last page
      pages.push(totalPages)
    }

    // Dedupe just in case logic overlaps
    return Array.from(new Set(pages))
  }

  if (totalPages <= 1) return null

  const pages = getPageNumbers()

  return (
    <div className="flex items-center justify-center gap-2 py-8">
      {/* Previous Button - Optional, keeping as requested for full nav or just numbers? User said "page 1 button...", usually implies numbers but arrows help. I will keep arrows but make them secondary or just rely on numbers if strictly requested. 
          User Request: "instead od arrows in pagination i need it page1 buton page 2 button... page n button"
          This implies numbered list. I will keeping Arrows as standard UI pattern usually accompanies numbers, 
          but making numbers the focus.
      */}
      
      {pages.map((page, index) => (
        <Button
          key={index}
          variant={page === currentPage ? "default" : "outline"}
          size="sm"
          onClick={() => typeof page === 'number' ? handlePageChange(page) : undefined}
          disabled={typeof page !== 'number'}
          className={`h-9 w-9 p-0 ${typeof page !== 'number' ? 'cursor-default hover:bg-background' : ''}`}
        >
          {page}
        </Button>
      ))}
    </div>
  )
}
