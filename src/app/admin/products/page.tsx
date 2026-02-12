import Link from 'next/link'
import { getProducts } from '@/lib/services/products'
import { Product } from '@/lib/types/product'
import { ProductTable } from '@/components/admin/product-table'
import { Plus, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const resolvedSearchParams = await searchParams
  let products: Product[] = []
  try {
    const result = await getProducts({ search: resolvedSearchParams.q })
    products = result.data
  } catch (error) {
    console.error('Failed to load products:', error)
  }

  return (
    <div className="container mx-auto py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
           <h2 className="text-3xl font-bold tracking-tight">Products</h2>
           <p className="text-muted-foreground">Manage your product catalog</p>
        </div>
        <Link href="/admin/products/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Add Product
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <form>
             <Input 
               name="q" 
               placeholder="Search products..." 
               className="pl-9" 
               defaultValue={resolvedSearchParams.q}
              />
           </form>
        </div>
      </div>

      <ProductTable products={products} />
    </div>
  )
}
