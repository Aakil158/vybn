import { getProductBySlug } from '@/lib/services/products'
import { FeaturedProductsGridView } from './featured-product-view'
import { HomeSection } from '@/lib/services/home-sections'
import { Product } from '@/lib/types/product'

interface FeaturedProductsSectionProps {
  section: HomeSection
}

export async function FeaturedProductsSection({ section }: FeaturedProductsSectionProps) {
  const contentData = section.content_data as { product_slug?: string }[] | undefined
  const productSlugs = contentData?.map(item => item.product_slug).filter(Boolean) as string[] || []

  // Fetch all products in parallel
  const products = await Promise.all(
      productSlugs.map(slug => getProductBySlug(slug))
  )

  // Filter out any nulls if products weren't found
  const validProducts = products.filter((p): p is Product => p !== null)

  const fallback = {
    title: section.title,
    subtitle: section.subtitle,
    ctaText: section.cta_text,
    ctaLink: section.cta_link,
    alignment: section.alignment as 'left' | 'center' | 'right',
  }

  // If no products found, don't render section
  if (validProducts.length === 0) {
      return null
  }

  return (
    <FeaturedProductsGridView 
      products={validProducts} 
      fallback={fallback} 
    />
  )
}
