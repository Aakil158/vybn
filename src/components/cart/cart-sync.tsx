"use client"

import { useEffect, useRef } from 'react'
import { useCartStore } from '@/lib/store/cart'
import { getCart } from '@/lib/services/cart'
import { CartItem } from '@/lib/store/cart'

export function CartSync() {
  const setItems = useCartStore((state) => state.setItems)
  // const clearCart = useCartStore((state) => state.clearCart) // Not needed if setItems replaces
  
  // Use a ref to prevent double-fetching in strict mode or re-renders
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    const syncCart = async () => {
      try {
        const remoteItems = await getCart()
        
        if (remoteItems) {
            // Map remote items to local CartItem structure
            const mappedItems: CartItem[] = remoteItems.map((item: any) => {
                const isVariant = !!item.variant_id
                const product = item.product
                const variant = item.variant
                
                const price = isVariant
                    ? (variant.selling_price ?? product.selling_price)
                    : product.selling_price
                
                const maxStock = isVariant ? variant.stock_quantity : product.stock_quantity

                // Extract color/size safely
                let color: string | undefined
                let size: string | undefined

                if (isVariant && variant.variant_attributes) {
                     const c = variant.variant_attributes.Color || variant.variant_attributes.color
                     if (c) color = typeof c === 'object' && 'name' in c ? c.name : c as string

                     const s = variant.variant_attributes.Size || variant.variant_attributes.size
                     if (s) {
                        const val = typeof s === 'object' && 'name' in s ? s.name : s as string
                        size = val && val.includes('-') ? val.split('-')[1].trim() : val
                      }
                }

                return {
                    id: item.variant_id || item.product_id, // Local store uses variant ID as ID if exists
                    productId: item.product_id,
                    variantId: item.variant_id || undefined,
                    name: product.name,
                    slug: product.slug,
                    price: price,
                    image: product.images?.[0]?.url,
                    color,
                    size,
                    quantity: item.quantity,
                    maxStock: maxStock || 100 // Fallback if not found, though should be
                }
            })

            // Update store
            // Only update if different? For now, server wins.
            if (mappedItems.length > 0) {
                 useCartStore.getState().setItems(mappedItems)
            }
        }
      } catch (error) {
        console.error('Failed to sync cart:', error)
      }
    }

    syncCart()
  }, [])

  return null
}
