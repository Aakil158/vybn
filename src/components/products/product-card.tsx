"use client"

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Eye } from 'lucide-react'
import { Product } from '@/lib/types/product'
import { cn } from '@/lib/utils'
import { WishlistButton } from './wishlist-button'
import { ColorBadge } from './color-badge'
import { QuickViewModal } from './quick-view-modal'
import { useAttributes } from '@/hooks/use-attributes'

interface ProductCardProps {
  product: Product
  userId?: string | null
  isInWishlist?: boolean
  className?: string
}

export function ProductCard({
  product,
  userId,
  isInWishlist = false,
  className
}: ProductCardProps) {
  const [showQuickView, setShowQuickView] = useState(false)
  const mainImage = product.images?.find(img => img.is_featured) || product.images?.[0]
  const hoverImage = product.images?.[1]
  const { getColorHex } = useAttributes()

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setShowQuickView(true)
  }

  return (
    <>
      <div className={cn("group block space-y-3 relative", className)}>
        <Link href={`/products/${product.slug}`} className="block">
          <div className="relative aspect-3/4 w-full overflow-hidden bg-secondary">
            {mainImage && mainImage.url ? (
              <Image
                src={mainImage.url}
                alt={mainImage.alt_text || product.name}
                fill
                className={cn(
                  "object-cover transition-all duration-500 will-change-transform",
                  hoverImage ? "group-hover:opacity-0" : "group-hover:scale-105"
                )}
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-secondary text-muted-foreground">
                No Image
              </div>
            )}

            {hoverImage && hoverImage.url && (
              <Image
                src={hoverImage.url}
                alt={hoverImage.alt_text || product.name}
                fill
                className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 object-cover"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              />
            )}

            {/* Badges */}
            <div className="absolute top-2 left-2 flex flex-col gap-1">
              {!product.is_active && (
                <span className="bg-destructive text-destructive-foreground text-[10px] uppercase tracking-wider px-2 py-1 font-medium">
                  Sold Out
                </span>
              )}
              {(() => {
                let maxDiscount = 0;

                if (product.has_variants && product.variants && product.variants.length > 0) {
                  const variantDiscounts = product.variants
                    .filter(v => v.is_available && v.base_price && v.selling_price && v.base_price > v.selling_price)
                    .map(v => ((v.base_price! - v.selling_price!) / v.base_price!) * 100);

                  if (variantDiscounts.length > 0) {
                    maxDiscount = Math.max(...variantDiscounts);
                  }
                } else if (product.discount_percentage) {
                  maxDiscount = product.discount_percentage;
                }

                if (Math.round(maxDiscount) > 0) {
                  return (
                    <span className="bg-primary text-primary-foreground text-[10px] uppercase tracking-wider px-2 py-1 font-bold shadow-sm">
                      {Math.round(maxDiscount)}% Off
                    </span>
                  );
                }
                return null;
              })()}
            </div>

            {/* Action Buttons - Appear on Hover */}
            <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <WishlistButton
                productId={product.id}
                userId={userId}
                initialInWishlist={isInWishlist}
                variant="icon"
              />
              <button
                onClick={handleQuickView}
                className="p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-all duration-200 shadow-sm"
                aria-label="Quick view"
              >
                <Eye className="h-4 w-4 text-gray-600" />
              </button>
            </div>

            {/* Quick Add Button - Mobile visible, Desktop on hover */}
            <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 hidden md:block">
              <button
                onClick={handleQuickView}
                className="w-full py-2.5 bg-foreground text-background text-xs uppercase tracking-widest font-semibold hover:bg-foreground/90 transition-colors"
              >
                Quick Add
              </button>
            </div>
          </div>
        </Link>

        <Link href={`/products/${product.slug}`} className="block space-y-1">
          <h3 className="text-sm font-medium uppercase tracking-wide text-foreground/90 group-hover:text-foreground transition-colors line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-center gap-2 text-sm">
            {(() => {
              // Calculate effective price/range for variable products
              let effectiveSellingPrice = product.selling_price;
              let minSellingPrice = product.selling_price;
              let maxSellingPrice = product.selling_price;
              let minBasePrice = product.base_price;
              let maxBasePrice = product.base_price;

              if (product.has_variants && product.variants && product.variants.length > 0) {
                const variantSellingPrices = product.variants
                  .filter(v => v.is_available)
                  .map(v => v.selling_price || 0)
                  .filter(p => p > 0);

                if (variantSellingPrices.length > 0) {
                  minSellingPrice = Math.min(...variantSellingPrices);
                  maxSellingPrice = Math.max(...variantSellingPrices);

                  const variantBasePrices = product.variants
                    .filter(v => v.is_available)
                    .map(v => v.base_price || 0)
                    .filter(p => p > 0);

                  if (variantBasePrices.length > 0) {
                    minBasePrice = Math.min(...variantBasePrices);
                    maxBasePrice = Math.max(...variantBasePrices);
                  }
                }
              }

              const hasPriceRange = minSellingPrice !== maxSellingPrice;

              return (
                <>
                  <span className="font-bold text-base text-foreground">
                    {hasPriceRange
                      ? `₹${minSellingPrice.toLocaleString('en-IN')} - ₹${maxSellingPrice.toLocaleString('en-IN')}`
                      : `₹${minSellingPrice.toLocaleString('en-IN')}`
                    }
                  </span>
                  {!hasPriceRange && minBasePrice > minSellingPrice && (
                    <span className="text-muted-foreground line-through text-xs font-normal">
                      ₹{minBasePrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </>
              );
            })()}
          </div>

          {/* Available colors indicator */}
          {product.variants && product.variants.length > 0 && (
            <div className="flex items-center gap-1 pt-1">
              {[...new Set(product.variants.map(v => {
                const val = v.variant_attributes?.Color || v.variant_attributes?.color;
                if (!val) return null;
                return typeof val === 'string' ? val : (typeof val === 'object' ? (val as any).value : null);
              }).filter((val): val is string => !!val))]
                .slice(0, 5)
                .map((color, i) => (
                  <ColorBadge
                    key={i}
                    color={getColorHex(color)}
                    title={color}
                    size="sm"
                    className="cursor-default"
                  />
                ))
              }
              {(() => {
                const uniqueColorsCount = [...new Set(product.variants.map(v => {
                  const val = v.variant_attributes?.Color || v.variant_attributes?.color;
                  if (!val) return null;
                  return typeof val === 'string' ? val : val.value;
                }).filter((val): val is string => !!val))].length;

                return uniqueColorsCount > 5 ? (
                  <span className="text-[10px] font-bold text-muted-foreground ml-0.5">+{uniqueColorsCount - 5}</span>
                ) : null;
              })()}
            </div>
          )}
        </Link>
      </div>

      {/* Quick View Modal */}
      {showQuickView && (
        <QuickViewModal
          product={product}
          open={showQuickView}
          onOpenChange={setShowQuickView}
          userId={userId}
          isInWishlist={isInWishlist}
        />
      )}
    </>
  )
}
