"use client"

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { X, ShoppingBag, ChevronLeft, Info, ChevronRight } from 'lucide-react'
import { Product, ProductVariant } from '@/lib/types/product'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { ColorBadge } from './color-badge'
import { VariationBadge } from './variation-badge'
import { useCartStore } from '@/lib/store/cart'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { getAttributes, Attribute } from '@/lib/services/attributes'

interface QuickViewModalProps {
  product: Product
  open: boolean
  onOpenChange: (open: boolean) => void
  userId?: string | null
  isInWishlist?: boolean
}

export function QuickViewModal({
  product,
  open,
  onOpenChange,
  userId,
  isInWishlist = false
}: QuickViewModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants?.[0] || null
  )
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const addItem = useCartStore(state => state.addItem)
  const [attributeDefs, setAttributeDefs] = useState<Attribute[]>([])

  useEffect(() => {
    if (open) {
      getAttributes().then(setAttributeDefs)
    }
  }, [open])

  const images = product.images || []

  // Update selected variant when color changes (if needed, though handled by onClick now)
  const handleAddToCart = async () => {
    // Optimistic update
    addItem(product, selectedVariant)
    toast.success(`${product.name} added to cart`)
    onOpenChange(false)

    // Sync with backend
    try {
        const { addToCart } = await import('@/lib/services/cart')
        await addToCart(product.id, selectedVariant?.id || null, 1)
    } catch (error) {
        console.error('Failed to add to backend cart:', error)
        toast.error('Failed to sync cart with server')
    }
  }

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const getAttrValue = (val: string | { name: string, value: string } | undefined) => {
    if (!val) return undefined
    if (typeof val === 'object' && 'name' in val) return val.name
    return val as string
  }

  const getAttrColorValue = (val: string | { name: string, value: string } | undefined) => {
    if (!val) return undefined
    if (typeof val === 'object' && 'value' in val) return val.value
    return val as string
  }

  const sizes = [...new Set(
    product.variants?.map(v => getAttrValue(v.variant_attributes?.Size || v.variant_attributes?.size)).filter(Boolean) as string[]
  )]
  const colors = [...new Set(
    product.variants?.map(v => getAttrValue(v.variant_attributes?.Color || v.variant_attributes?.color)).filter(Boolean) as string[]
  )]

  const currentPrice = selectedVariant
    ? (selectedVariant.selling_price ?? product.selling_price)
    : product.selling_price

  const isOutOfStock = selectedVariant
    ? selectedVariant.stock_quantity <= 0
    : product.stock_quantity <= 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] lg:max-w-7xl h-[90vh] p-0 overflow-hidden bg-background border-none shadow-2xl rounded-none flex flex-col">
        <DialogHeader className="sr-only">
          <DialogTitle>{product.name}</DialogTitle>
        </DialogHeader>

        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-4 top-4 z-50 p-2 bg-background/50 backdrop-blur-md rounded-full hover:bg-background transition-all"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col lg:flex-row h-full overflow-hidden">
          {/* Left: Image Gallery (Scrollable on mobile, sticky/full on desktop) */}
          <div className="relative w-full lg:w-3/5 bg-secondary/30 flex flex-col pt-8 h-1/2 lg:h-full overflow-hidden">
            <div className="relative aspect-square w-full max-w-xl mx-auto overflow-hidden group">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={currentImageIndex}
                  initial={{ x: 300, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -300, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="absolute inset-0"
                >
                  {images.length > 0 ? (
                    <Image
                      src={images[currentImageIndex]?.url}
                      alt={images[currentImageIndex]?.alt_text || product.name}
                      fill
                      priority
                      className="object-contain"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground bg-secondary">
                      No Image Available
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {images.length > 1 && (
                <>
                  <button
                    onClick={(e) => { e.stopPropagation(); prevImage(); }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-background/80 backdrop-blur-md border border-foreground/5 rounded-full hover:bg-background shadow-lg transition-all z-20"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); nextImage(); }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-background/80 backdrop-blur-md border border-foreground/5 rounded-full hover:bg-background shadow-lg transition-all z-20"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>

          
          {/* Right: Product Details (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-background/50 backdrop-blur-sm border-t lg:border-t-0 lg:border-l border-foreground/5 h-1/2 lg:h-full">
            <div className="space-y-4 text-center max-w-xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold uppercase tracking-tight leading-tight">
                {product.name}
              </h2>

              <div className="flex flex-col items-center gap-1">
                <span className="text-xl font-bold tracking-tighter">
                  ₹{currentPrice.toLocaleString('en-IN')}
                </span>
                {product.base_price > currentPrice && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground line-through decoration-1 opacity-50">
                      ₹{product.base_price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[9px] font-extrabold text-green-600 bg-green-50 px-1.5 py-0.5 rounded uppercase tracking-widest border border-green-100">
                      {Math.round(((product.base_price - currentPrice) / product.base_price) * 100)}% Off
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              {/* Left Column: Variations */}
              <div className="space-y-6">
                {/* Color Selection */}
                {colors.length > 0 && (
                  <div className="space-y-3 text-center md:text-left">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-foreground/70">Color</span>
                       <span className="text-[8px] text-muted-foreground font-bold uppercase tracking-widest bg-foreground/[0.03] px-1.5 py-0.5 rounded-sm">
                        {(() => {
                          const val = getAttrValue(selectedVariant?.variant_attributes?.Color || selectedVariant?.variant_attributes?.color)
                          return val || 'Select'
                        })()}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2.5 justify-center md:justify-start">
                       {colors.map((colorName) => {
                        const variant = product.variants?.find(
                          v => getAttrValue(v.variant_attributes?.Color || v.variant_attributes?.color) === colorName
                        )
                        const isSelected =
                          getAttrValue(selectedVariant?.variant_attributes?.Color || selectedVariant?.variant_attributes?.color) === colorName

                        // Resolve color hex from definitions
                        const colorDef = attributeDefs.find(d => d.name.toLowerCase() === 'color')
                        let colorHex = colorName
                        if (colorDef) {
                            const values = typeof colorDef.values === 'string' ? JSON.parse(colorDef.values) : colorDef.values
                            if (values[colorName]) colorHex = values[colorName]
                        }

                        return (
                          <ColorBadge
                            key={colorName}
                            color={colorHex}
                            title={colorName}
                            selected={isSelected}
                            onClick={() => variant && setSelectedVariant(variant)}
                          />
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Size Selection */}
                {sizes.length > 0 && (
                  <div className="space-y-3 text-center md:text-left">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-foreground/70">Size</span>
                      <button className="text-[8px] font-extrabold text-muted-foreground hover:text-foreground underline underline-offset-4 uppercase tracking-[0.1em] transition-colors">
                        Guide
                      </button>
                    </div>
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-4 gap-2">
                       {sizes.map((sizeName) => {
                        const variant = product.variants?.find(
                          v => getAttrValue(v.variant_attributes?.Size || v.variant_attributes?.size) === sizeName
                        )
                        const isSelected = selectedVariant?.id === variant?.id ||
                          getAttrValue(selectedVariant?.variant_attributes?.Size || selectedVariant?.variant_attributes?.size) === sizeName
                        const isAvailable = variant && variant.stock_quantity > 0

                        // Resolve value from definitions
                        const sizeDef = attributeDefs.find(d => d.name.toLowerCase() === 'size')
                        let resolvedValue: any = sizeName
                        if (sizeDef) {
                            const values = typeof sizeDef.values === 'string' ? JSON.parse(sizeDef.values) : sizeDef.values
                            if (values[sizeName]) {
                                resolvedValue = { name: sizeName, value: values[sizeName] }
                            }
                        }

                        return (
                          <VariationBadge
                            key={sizeName}
                            value={resolvedValue}
                            selected={isSelected}
                            disabled={!isAvailable}
                            onClick={() => variant && setSelectedVariant(variant)}
                          />
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Info and Actions */}
              <div className="space-y-6">
                {/* Availability */}
                <div className="space-y-3 text-center md:text-left">
                  <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-foreground/70">Status</span>
                  <div className="flex items-center justify-center md:justify-start gap-2 p-3 bg-foreground/[0.02] rounded-sm">
                    <div className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      selectedVariant && selectedVariant.stock_quantity > 0 ? "bg-green-500" : "bg-red-500"
                    )} />
                    <p className={cn(
                      "text-[8px] font-extrabold uppercase tracking-widest",
                      selectedVariant && selectedVariant.stock_quantity > 5 ? "text-green-600" :
                        selectedVariant && selectedVariant.stock_quantity > 0 ? "text-amber-600" : "text-red-600"
                    )}>
                      {selectedVariant && selectedVariant.stock_quantity > 5
                        ? "In Stock"
                        : selectedVariant && selectedVariant.stock_quantity > 0
                          ? `Low Stock (${selectedVariant.stock_quantity})`
                          : "Sold Out"}
                    </p>
                  </div>
                </div>

                {/* Main Actions */}
                <div className="flex flex-col gap-3">
                  <Button
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className="w-full h-12 uppercase tracking-[0.2em] font-extrabold rounded-none text-[10px] transition-all active:scale-[0.98] shadow-lg"
                    size="lg"
                  >
                    <ShoppingBag className="h-4 w-4 mr-1.5" />
                    {isOutOfStock ? "Sold Out" : "Add to Order"}
                  </Button>

                  <Link
                    href={`/products/${product.slug}`}
                    className="group flex items-center justify-center gap-2 py-2 text-[8px] font-extrabold text-muted-foreground hover:text-foreground uppercase tracking-[0.2em] transition-all border border-foreground/5 hover:border-foreground/10"
                    onClick={() => onOpenChange(false)}
                  >
                    <span>Full Details</span>
                    <Info className="h-3 w-3 transition-transform group-hover:scale-110" />
                  </Link>
                </div>
              </div>
            </div>
            </div>
          </div>
        {/* </div> */}
      </DialogContent>
    </Dialog>
  )
}
