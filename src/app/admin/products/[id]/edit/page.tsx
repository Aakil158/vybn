import { notFound } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { ProductForm } from '@/components/admin/product-form'
import { Product } from '@/lib/types/product'

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  // We need a specific getById because existing getProductBySlug isn't enough for ID-based Admin routing
  // And standard getProducts returns a list.
  // Direct DB call here for simplicity in Admin
  const { id } = await params
  const supabase = await createClient()
  const { data: product } = await supabase
    .from('products')
    .select(`
      *,
      variants:product_variants(*),
      images:product_media(*)
    `)
    .eq('id', id)
    .single()

  if (!product) {
    notFound()
  }

  // Populate card_images for the form (derived from images without variant_id)
  const productData = product as Product
  if (productData.images) {
      productData.card_images = productData.images
          .filter(img => !img.variant_id)
          .sort((a, b) => a.position - b.position)
          .slice(0, 2)
          .map(img => img.url)
  }

  return (
    <div className="container mx-auto py-10 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Edit Product</h1>
        <p className="text-muted-foreground">Update product details</p>
      </div>
      
      <ProductForm initialData={product as Product} />
    </div>
  )
}
