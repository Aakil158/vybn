import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { Product, ProductVariant } from '@/lib/types/product'

export interface PosCartItem {
  id: string
  productId?: string
  variantId?: string | null
  name: string
  price: number
  quantity: number
  isCustom?: boolean
}

interface PosCartState {
  items: PosCartItem[]
  addItem: (product: Product | null, variant: ProductVariant | null, customItem?: { name: string, price: number }) => void
  removeItem: (itemId: string) => void
  updateQuantity: (itemId: string, quantity: number) => void
  clearCart: () => void
  getCartTotal: () => number
}

export const usePosCartStore = create<PosCartState>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (product, variant, customItem) => {
        set((state) => {
          // Handle Custom Item
          if (customItem) {
             const newItem: PosCartItem = {
               id: `custom-${Date.now()}`,
               name: customItem.name,
               price: customItem.price,
               quantity: 1,
               isCustom: true
             }
             return { items: [...state.items, newItem] }
          }

          if (!product) return state

          const itemId = variant ? variant.id : product.id
          const existingItem = state.items.find((item) => item.id === itemId)
          
          const price = variant 
            ? (variant.selling_price ?? product.selling_price) 
            : product.selling_price

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.id === itemId
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            }
          }

          const newItem: PosCartItem = {
            id: itemId,
            productId: product.id,
            variantId: variant?.id,
            name: product.name,
            price: price,
            quantity: 1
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
              return { ...item, quantity: Math.max(1, quantity) }
            }
            return item
          }),
        }))
      },

      clearCart: () => set({ items: [] }),

      getCartTotal: () => {
        return get().items.reduce((total, item) => total + item.price * item.quantity, 0)
      }
    }),
    {
      name: 'vybn-pos-cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
