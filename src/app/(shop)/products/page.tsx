import { Suspense } from 'react'
import { getProducts } from '@/lib/services/products'
import { ProductCard } from '@/components/products/product-card'
import { Skeleton } from '@/components/ui/skeleton'
import { ProductFilters } from '@/components/products/product-filters'
import { ProductSort } from '@/components/products/product-sort'
import { ProductPagination } from '@/components/products/product-pagination'
import { createClient } from '@/utils/supabase/server'
import { getWishlistProductIds } from '@/lib/services/wishlist'
import { getCategoriesWithChildren } from '@/lib/services/categories'
import { getAttributes } from '@/lib/services/attributes'

export const dynamic = 'force-dynamic'

interface ProductsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams

  const category = typeof params.category === 'string' ? params.category : undefined
  const search = typeof params.search === 'string' ? params.search : undefined
  const sort = typeof params.sort === 'string' ? params.sort : 'newest'
  const minPrice = typeof params.minPrice === 'string' ? Number(params.minPrice) : undefined
  const maxPrice = typeof params.maxPrice === 'string' ? Number(params.maxPrice) : undefined
  const colors = typeof params.colors === 'string' ? params.colors.split(',') : undefined
  const sizes = typeof params.sizes === 'string' ? params.sizes.split(',') : undefined
  const featured = params.featured === 'true'

  const page = typeof params.page === 'string' ? Number(params.page) : 1
  const limit = 12
  const offset = (page - 1) * limit

  // Get current user
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const categories = await getCategoriesWithChildren()
  const allAttributes = await getAttributes()

  // Build attributes record from searchParams dynamically
  const selectedAttributes: Record<string, string[]> = {}
  allAttributes.forEach(attr => {
    let values: string[] = []
    if (attr.name === 'Color' && params.colors) {
      values = typeof params.colors === 'string' ? params.colors.split(',') : (params.colors as string[])
    } else if (attr.name === 'Size' && params.sizes) {
      values = typeof params.sizes === 'string' ? params.sizes.split(',') : (params.sizes as string[])
    } else {
      const urlKey = attr.name.toLowerCase()
      const val = params[urlKey]
      if (val) {
        values = typeof val === 'string' ? val.split(',') : (val as string[])
      }
    }

    if (values.length > 0) {
      selectedAttributes[attr.name] = values
    }
  })

  // Fetch products and wishlist in parallel
  const [productsData, wishlistIds] = await Promise.all([
    getProducts({
      categorySlug: category,
      search,
      minPrice,
      maxPrice,
      sort,
      limit,
      offset,
      attributes: selectedAttributes,
      featured
    }),
    user ? getWishlistProductIds(user.id) : Promise.resolve([])
  ])

  const { data: products, count } = productsData
  const totalPages = Math.ceil(count / limit)

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 mt-6">
      <div className="flex flex-col gap-8">
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b pb-6 gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold uppercase tracking-tight">
              {category
                ? `${category} Collection`
                : featured
                  ? 'Sale'
                  : sort === 'bestsellers'
                    ? 'Best Sellers'
                    : sort === 'featured'
                      ? 'Featured Collection'
                      : sort === 'sale'
                        ? 'On Sale'
                        : sort === 'newest'
                          ? 'Newest Arrivals'
                          : 'All Products'}
            </h1>
            <p className="text-muted-foreground text-sm">
              {count} {count === 1 ? 'result' : 'results'} found
            </p>
          </div>

          <div className="flex items-center gap-4 self-start md:self-auto">
            <ProductFilters categories={categories as any} attributes={allAttributes} />
            <ProductSort />
          </div>
        </div>

        {/* Product Grid */}
        <Suspense fallback={<ProductGridSkeleton />}>
          {products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  userId={user?.id}
                  isInWishlist={wishlistIds.includes(product.id)}
                />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center space-y-4">
              <p className="text-muted-foreground text-lg">No products found matching your criteria.</p>
              <p className="text-sm text-muted-foreground/60">Try clearing filters or changing your search.</p>
            </div>
          )}
        </Suspense>

        {/* Pagination */}
        <ProductPagination totalPages={totalPages} currentPage={page} />
      </div>
    </div>
  )
}

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-3/4 w-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  )
}
