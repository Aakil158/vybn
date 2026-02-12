import { notFound } from 'next/navigation'
import { getProductBySlug, getProducts } from '@/lib/services/products'
import { createClient } from '@/utils/supabase/server'
import { getWishlistProductIds } from '@/lib/services/wishlist'
import { ProductDetailClient } from '@/components/products/product-detail-client'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product) {
    notFound()
  }

  // Fetch related products (same category)
  const { data: relatedProducts } = await getProducts({
    categorySlug: product.category?.slug,
    limit: 10,
    // exclude current product in client or here? client does it.
  })

  // Fetch best sellers (global)
  const { data: bestSellers } = await getProducts({
    sort: 'bestsellers',
    limit: 4
  })

  // Get current user and wishlist
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const wishlistIds = user ? await getWishlistProductIds(user.id) : []

  // Combine for the "allProducts" pool that the client needs for its logic
  // (The client logic filters this list again, so we just need to provide a good pool)
  const allProducts = [...relatedProducts, ...bestSellers]

  // Deduplicate just in case
  const seen = new Set<string>()
  const uniqueProducts = []
  for (const p of allProducts) {
    if (!seen.has(p.id)) {
      seen.add(p.id)
      uniqueProducts.push(p)
    }
  }

  return (
    <div className="w-full">
      <ProductDetailClient
        product={product}
        allProducts={uniqueProducts}
        userId={user?.id}
        wishlistIds={wishlistIds}
      />
    </div>
  )
}
