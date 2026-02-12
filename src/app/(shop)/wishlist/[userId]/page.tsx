import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Heart, ShoppingBag, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PublicWishlistPageProps {
  params: Promise<{ userId: string }>
}

export default async function PublicWishlistPage({ params }: PublicWishlistPageProps) {
  const { userId } = await params
  const supabase = await createClient()

  // Get user profile for display name
  const { data: profile } = await supabase
    .from('users')
    .select('full_name')
    .eq('id', userId)
    .single()

  // Get wishlist items
  const { data: wishlist, error } = await supabase
    .from('wishlist')
    .select(`
      id,
      product:products (
        *,
        images:product_media(*)
      )
    `)
    .eq('user_id', userId)

  if (error || !wishlist) {
    notFound()
  }

  const userName = profile?.full_name || 'Someone'

  return (
    <div className="container mx-auto px-4 py-12 min-h-screen">
      <Link href="/products" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      <div className="flex items-center gap-3 mb-8">
        <Heart className="h-8 w-8 text-red-500 fill-red-500" />
        <div>
          <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-wide">
            {userName}'s Wishlist
          </h1>
          <p className="text-muted-foreground text-sm">
            {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} saved
          </p>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-6 text-center">
          <div className="w-24 h-24 bg-secondary/50 rounded-full flex items-center justify-center">
            <Heart className="h-12 w-12 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">This wishlist is empty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {wishlist.map((item: any) => (
            <Link 
              key={item.id} 
              href={`/products/${item.product.slug}`}
              className="group border rounded-lg overflow-hidden bg-background hover:shadow-lg transition-shadow"
            >
              <div className="relative aspect-[3/4] bg-secondary">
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
              
              <div className="p-4 space-y-2">
                <h3 className="font-medium uppercase tracking-wide text-sm line-clamp-1 group-hover:underline">
                  {item.product.name}
                </h3>
                
                <div className="flex items-center gap-2">
                  <span className="font-semibold">₹{item.product.selling_price.toLocaleString('en-IN')}</span>
                  {item.product.base_price > item.product.selling_price && (
                    <span className="text-muted-foreground line-through text-sm">
                      ₹{item.product.base_price.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Call to Action */}
      <div className="mt-12 text-center border-t pt-8">
        <p className="text-muted-foreground mb-4">Want to create your own wishlist?</p>
        <Link href="/products">
          <Button size="lg" className="gap-2 uppercase tracking-widest font-semibold">
            <ShoppingBag className="h-4 w-4" />
            Start Shopping
          </Button>
        </Link>
      </div>
    </div>
  )
}
