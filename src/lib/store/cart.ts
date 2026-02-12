import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { Product, ProductVariant } from '@/lib/types/product'

export interface CartItem {
  id: string // variant_id or product_id if no variant
  productId: string
  variantId?: string | null
  name: string
  slug: string
  price: number
  image?: string
  color?: string
  size?: string
  quantity: number
  maxStock: number
  variantAttributes?: Record<string, string | { name: string, value: string }>
}

interface CartState {
  items: CartItem[]
  addItem: (product: Product, variant?: ProductVariant | null) => void
  removeItem: (itemId: string) => void
  updateQuantity: (itemId: string, quantity: number) => void
  setItems: (items: CartItem[]) => void
  clearCart: () => void
  getCartTotal: () => number
  getItemCount: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      
      setItems: (items) => set({ items }),

      addItem: (product, variant) => {
        set((state) => {
          const itemId = variant ? variant.id : product.id
          const existingItem = state.items.find((item) => item.id === itemId)

          const price = variant 
            ? (variant.selling_price ?? product.selling_price)
            : product.selling_price

          const maxStock = variant ? variant.stock_quantity : product.stock_quantity
          
          if (existingItem) {
            if (existingItem.quantity >= maxStock) return state // Don't exceed stock

            return {
              items: state.items.map((item) =>
                item.id === itemId
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            }
          }

          const newItem: CartItem = {
            id: itemId,
            productId: product.id,
            variantId: variant?.id,
            name: product.name,
            slug: product.slug,
            price: price,
            image: variant?.images?.[0] || product.images?.[0]?.url,
            color: (() => {
              const attr = variant?.variant_attributes?.['Color'] || variant?.variant_attributes?.['color']
              if (typeof attr === 'object' && attr !== null && 'name' in attr) return attr.name
              return attr as string
            })(),
            size: (() => {
              const attr = variant?.variant_attributes?.['Size'] || variant?.variant_attributes?.['size']
              const val = typeof attr === 'object' && attr !== null && 'name' in attr ? attr.name : attr as string
              if (val && val.includes('-')) return val.split('-')[1].trim()
              return val
            })(),
            quantity: 1,
            maxStock: maxStock
          }

          return { items: [...state.items, newItem] }
        })
      },

      removeItem: (itemId) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== itemId),
        }))
      },

      updateQuantity: (itemId, quantity) => {
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id === itemId) {
              const newQuantity = Math.max(1, Math.min(quantity, item.maxStock))
              return { ...item, quantity: newQuantity }
            }
            return item
          }),
        }))
      },

      clearCart: () => set({ items: [] }),

      getCartTotal: () => {
        return get().items.reduce((total, item) => total + item.price * item.quantity, 0)
      },

      getItemCount: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0)
      }
    }),
    {
      name: 'vybn-cart-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
