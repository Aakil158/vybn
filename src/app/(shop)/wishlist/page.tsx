'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Product } from '@/lib/types/product'
import { Preloader } from '@/components/ui/preloader'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Trash2, Share2, ShoppingBag, Heart, Copy, Check } from 'lucide-react'
import { useRouter, usePathname } from 'next/navigation'
import { useCartStore } from '@/lib/store/cart'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from '@/components/ui/input'

interface WishlistItem {
  id: string
  product: Product
}

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ id: string; user_metadata?: { full_name?: string } } | null>(null)
  const [copied, setCopied] = useState(false)
  const supabase = createClient()
  const router = useRouter()
  const pathname = usePathname()
  const addItem = useCartStore(state => state.addItem)

  useEffect(() => {
    const fetchWishlist = async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        // Redirect to login with return URL
        router.push(`/login?redirect=${encodeURIComponent(pathname)}`)
        return
      }

      setUser(user)

      const { data, error } = await supabase
        .from('wishlist')
        .select(`
          id,
          product:products (
            *,
            images:product_media(*)
          )
        `)
        .eq('user_id', user.id)

      if (error) {
        console.error('Error fetching wishlist:', error)
      } else {
        setWishlist(data as any[] || [])
      }
      setLoading(false)
    }

    fetchWishlist()
  }, [supabase, router, pathname])

  const removeFromWishlist = async (id: string) => {
    const { error } = await supabase
      .from('wishlist')
      .delete()
      .eq('id', id)

    if (!error) {
      setWishlist(prev => prev.filter(item => item.id !== id))
    }
  }

  const handleAddToCart = (product: Product) => {
    const defaultVariant = product.variants?.[0] || null
    addItem(product, defaultVariant)
  }

  const shareUrl = user ? `${window.location.origin}/wishlist/${user.id}` : ''

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) return <Preloader />

  return (
    <div className="container mx-auto px-4 py-12 mt-6 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Heart className="h-8 w-8" />
          <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-wide">My Wishlist</h1>
        </div>

        {wishlist.length > 0 && (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Share2 className="h-4 w-4" />
                Share
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Share Your Wishlist</DialogTitle>
                <DialogDescription>
                  Anyone with this link can view your wishlist (read-only).
                </DialogDescription>
              </DialogHeader>
              <div className="flex gap-2 mt-4">
                <Input
                  value={shareUrl}
                  readOnly
                  className="font-mono text-sm"
                />
                <Button onClick={handleCopyLink} variant="outline" className="shrink-0">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {wishlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-6 text-center">
          <div className="w-24 h-24 bg-secondary/50 rounded-full flex items-center justify-center">
            <Heart className="h-12 w-12 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <p className="text-lg font-medium">Your wishlist is empty</p>
            <p className="text-muted-foreground">Save items you love to your wishlist.</p>
          </div>
          <Link href="/products">
            <Button size="lg" className="uppercase tracking-widest font-semibold gap-2">
              Explore Products
              <ShoppingBag className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <p className="text-muted-foreground mb-6">{wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {wishlist.map((item) => (
              <div key={item.id} className="group relative border rounded-lg overflow-hidden bg-background">
                <Link href={`/products/${item.product.slug}`}>
                  <div className="relative aspect-3/4 bg-secondary">
                    {item.product.images?.[0] ? (
                      <Image
                        src={item.product.images[0].url}
                        alt={item.product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-muted-foreground">
                        No Image
                      </div>
                    )}
                  </div>
                </Link>

                <div className="p-2 md:p-4 space-y-3">
                  <Link href={`/products/${item.product.slug}`}>
                    <h3 className="font-medium uppercase tracking-wide text-sm line-clamp-1 hover:underline">
                      {item.product.name}
                    </h3>
                  </Link>

                  <div className="flex items-center gap-2">
                    <span className="font-semibold">₹{item.product.selling_price.toLocaleString('en-IN')}</span>
                    {item.product.base_price > item.product.selling_price && (
                      <span className="text-muted-foreground line-through text-sm">
                        ₹{item.product.base_price.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleAddToCart(item.product)}
                      size="sm"
                      className="flex-1 gap-1 text-xs uppercase tracking-wider w-3/4"
                    >
                      <ShoppingBag className="h-3 w-3" />
                      Add to Cart
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0 w-1/4"
                      onClick={() => removeFromWishlist(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
