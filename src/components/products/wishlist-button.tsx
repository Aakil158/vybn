"use client"

import { useState, useTransition } from 'react'
import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toggleWishlist } from '@/lib/services/wishlist'
import { useRouter } from 'next/navigation'

interface WishlistButtonProps {
  productId: string
  userId?: string | null
  initialInWishlist?: boolean
  variant?: 'icon' | 'default'
  className?: string
}

export function WishlistButton({ 
  productId, 
  userId,
  initialInWishlist = false,
  variant = 'icon',
  className 
}: WishlistButtonProps) {
  const [isInWishlist, setIsInWishlist] = useState(initialInWishlist)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!userId) {
      // Redirect to login if not authenticated
      router.push('/login?redirect=' + encodeURIComponent(window.location.pathname))
      return
    }

    startTransition(async () => {
      const result = await toggleWishlist(userId, productId)
      setIsInWishlist(result.added)
    })
  }

  if (variant === 'icon') {
    return (
      <button
        onClick={handleClick}
        disabled={isPending}
        className={cn(
          "p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-all duration-200 shadow-sm",
          isPending && "opacity-50 cursor-not-allowed",
          className
        )}
        aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
      >
        <Heart 
          className={cn(
            "h-4 w-4 transition-all duration-200",
            isInWishlist ? "fill-red-500 text-red-500" : "text-gray-600 hover:text-red-500"
          )}
        />
      </button>
    )
  }

  return (
    <Button
      onClick={handleClick}
      disabled={isPending}
      variant={isInWishlist ? "default" : "outline"}
      className={cn("gap-2", className)}
    >
      <Heart 
        className={cn(
          "h-4 w-4",
          isInWishlist && "fill-current"
        )}
      />
      {isInWishlist ? "In Wishlist" : "Add to Wishlist"}
    </Button>
  )
}
