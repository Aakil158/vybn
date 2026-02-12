"use client"

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Product, ProductVariant } from '@/lib/types/product'
import { VariantSelector } from './variant-selector'
import { Button } from '@/components/ui/button'
import { ShoppingBag, Check } from 'lucide-react'
import { useCartStore } from '@/lib/store/cart'

export function VariantSelectorWrapper({ product }: { product: Product }) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const addItem = useCartStore((state) => state.addItem)
  const [isSuccess, setIsSuccess] = useState(false)
  
  const handleAddToCart = async () => {
    if (product.has_variants && !selectedVariant) {
      alert('Please select size/color')
      return
    }
    
    // Add to local store
    addItem(product, selectedVariant)
    setIsSuccess(true)
    setTimeout(() => setIsSuccess(false), 2000)

    // Sync with backend
    try {
        const { addToCart } = await import('@/lib/services/cart')
        await addToCart(product.id, selectedVariant?.id || null, 1)
    } catch (error) {
        console.error('Failed to add to backend cart:', error)
    }
  }

  return (
    <div className="space-y-8">
      {product.has_variants && product.variants && (
        <VariantSelector 
          variants={product.variants} 
          onVariantChange={setSelectedVariant}
        />
      )}

      <div className="flex flex-col gap-3">
        <Button 
          size="lg" 
          className={cn("w-full uppercase tracking-wider font-bold h-12 transition-all", isSuccess && "bg-green-600 hover:bg-green-700")}
          onClick={handleAddToCart}
          disabled={(product.has_variants && !selectedVariant) || isSuccess}
        >
           {isSuccess ? (
            <Check className="mr-2 h-4 w-4" />
          ) : (
            <ShoppingBag className="mr-2 h-4 w-4" />
          )}
          {isSuccess ? "Added to Cart" : (product.has_variants && !selectedVariant ? "Select Options" : "Add to Cart")}
        </Button>
        <p className="text-xs text-center text-muted-foreground">
          Free shipping on prepaid orders above ₹5,000
        </p>
      </div>
    </div>
  )
}
