"use client"

import { ShoppingBag, Minus, Plus, Trash2, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useCartStore } from '@/lib/store/cart'
import { useEffect, useState } from 'react'

export function CartSheet({ isTransparent = false }: { isTransparent?: boolean }) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const items = useCartStore((state) => state.items)
  const removeItem = useCartStore((state) => state.removeItem)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const getCartTotal = useCartStore((state) => state.getCartTotal)
  const getItemCount = useCartStore((state) => state.getItemCount)

  // Hydration fix for persist middleware
  const [isMounted, setIsMounted] = useState(false)
  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) return null

  const itemCount = getItemCount()
  const total = getCartTotal()

  const handleCheckout = () => {
    setIsOpen(false)
    router.push('/checkout')
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className={`relative ${isTransparent ? 'text-white hover:bg-white/20 hover:text-white' : ''}`}>
          <ShoppingBag className="h-5 w-5" />
          {itemCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center">
              {itemCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col w-full sm:max-w-md">
        <SheetHeader className="space-y-2.5 pr-6">
          <SheetTitle className="text-xl font-bold uppercase tracking-wider">Cart ({itemCount})</SheetTitle>
          <Separator />
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4">
            <ShoppingBag className="h-12 w-12 text-muted-foreground/30" />
            <p className="text-lg font-medium text-muted-foreground">Your cart is empty</p>
            <SheetClose asChild>
              <Button variant="outline" className="uppercase tracking-wide">
                Continue Shopping
              </Button>
            </SheetClose>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto -mx-6 px-8">
              <div className="space-y-6 py-4">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="relative aspect-[3/4] w-20 overflow-hidden bg-secondary rounded-sm flex-shrink-0">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">No img</div>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex justify-between items-start gap-2">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => setIsOpen(false)}
                            className="font-medium text-sm hover:underline line-clamp-2 uppercase"
                          >
                            {item.name}
                          </Link>
                          <button
                            onClick={async () => {
                                // Optimistic
                                removeItem(item.id)
                                // Sync backend
                                try {
                                    const { removeCartItem } = await import('@/lib/services/cart')
                                    await removeCartItem(item.productId, item.variantId || null)
                                } catch (e) {
                                    console.error('Failed to remove item from cart', e)
                                }
                            }}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        {(item.size || item.color) && (
                          <p className="text-xs text-muted-foreground">
                            {item.size} {item.color && `| ${item.color}`}
                          </p>
                        )}
                        <p className="font-semibold text-sm">
                          ₹{item.price.toLocaleString('en-IN')}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center border rounded-md">
                          <button
                            onClick={async () => {
                                // Optimistic update
                                updateQuantity(item.id, item.quantity - 1)
                                // Sync backend
                                try {
                                    const { updateCartItem } = await import('@/lib/services/cart')
                                    await updateCartItem(item.productId, item.variantId || null, item.quantity - 1)
                                } catch (e) {
                                    console.error('Failed to update cart quantity', e)
                                }
                            }}
                            className="h-7 w-7 flex items-center justify-center hover:bg-secondary transition-colors"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                          <button
                            onClick={async () => {
                                // Optimistic
                                updateQuantity(item.id, item.quantity + 1)
                                // Sync backend
                                try {
                                    const { updateCartItem } = await import('@/lib/services/cart')
                                    await updateCartItem(item.productId, item.variantId || null, item.quantity + 1)
                                } catch (e) {
                                    console.error('Failed to update cart quantity', e)
                                }
                            }}
                            className="h-7 w-7 flex items-center justify-center hover:bg-secondary transition-colors"
                            disabled={item.quantity >= item.maxStock}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        {item.quantity >= item.maxStock && (
                          <span className="text-[10px] text-destructive font-medium">Max Limit</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 px-1">
              <Separator />
              <div className="space-y-1.5 px-2">
                <div className="flex justify-between text-sm font-medium">
                  <span>Subtotal</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Shipping and taxes calculated at checkout.
                </p>
              </div>
              <SheetFooter className="px-1">
                <Button className="w-full uppercase font-bold tracking-widest h-12" size="lg" onClick={handleCheckout}>
                  Checkout
                </Button>
              </SheetFooter>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
