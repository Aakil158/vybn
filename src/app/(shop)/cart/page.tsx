"use client"

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Minus, Plus, X, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react'
import { useCartStore, CartItem } from '@/lib/store/cart'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'

export default function CartPage() {
  const items = useCartStore(state => state.items)
  const updateQuantity = useCartStore(state => state.updateQuantity)
  const removeItem = useCartStore(state => state.removeItem)
  const getCartTotal = useCartStore(state => state.getCartTotal)
  const clearCart = useCartStore(state => state.clearCart)
  
  const [mounted, setMounted] = useState(false)
  const [couponCode, setCouponCode] = useState('')

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="animate-pulse space-y-8">
          <div className="h-10 w-48 bg-secondary rounded" />
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-secondary rounded" />
              ))}
            </div>
            <div className="h-64 bg-secondary rounded" />
          </div>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-lg mx-auto text-center space-y-6">
          <div className="w-24 h-24 mx-auto bg-secondary/50 rounded-full flex items-center justify-center">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold uppercase tracking-wide">Your Cart is Empty</h1>
          <p className="text-muted-foreground">
            Looks like you haven't added anything yet. Explore our collection and find something you love.
          </p>
          <Link href="/products">
            <Button size="lg" className="gap-2 uppercase tracking-widest font-semibold">
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const subtotal = getCartTotal()
  const shipping = subtotal >= 999 ? 0 : 99
  const total = subtotal + shipping

  return (
    <div className="container mx-auto px-4 py-8 md:py-16">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-wide">
          Shopping Cart ({items.length})
        </h1>
        <button 
          onClick={clearCart}
          className="text-sm text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1"
        >
          <Trash2 className="h-4 w-4" />
          Clear All
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-0">
          {items.map((item, index) => (
            <CartItemRow 
              key={item.id} 
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
              showDivider={index < items.length - 1}
            />
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-secondary/30 p-6 space-y-6 sticky top-24">
            <h2 className="text-lg font-bold uppercase tracking-wide">Order Summary</h2>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">
                  {shipping === 0 ? (
                    <span className="text-green-600">FREE</span>
                  ) : (
                    `₹${shipping}`
                  )}
                </span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-muted-foreground">
                  Add ₹{(999 - subtotal).toLocaleString('en-IN')} more for free shipping
                </p>
              )}
            </div>

            <Separator />

            {/* Coupon Code */}
            <div className="space-y-3">
              <label className="text-sm font-medium">Promo Code</label>
              <div className="flex gap-2">
                <Input 
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1"
                />
                <Button variant="outline" size="sm">
                  Apply
                </Button>
              </div>
            </div>

            <Separator />

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>

            <Link href="/checkout" className="block">
              <Button className="w-full h-12 uppercase tracking-widest font-bold" size="lg">
                Proceed to Checkout
              </Button>
            </Link>

            <div className="text-center space-y-2">
              <p className="text-xs text-muted-foreground">
                Taxes calculated at checkout
              </p>
              <Link 
                href="/products" 
                className="text-sm text-muted-foreground hover:text-foreground underline"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface CartItemRowProps {
  item: CartItem
  onUpdateQuantity: (id: string, quantity: number) => void
  onRemove: (id: string) => void
  showDivider: boolean
}

function CartItemRow({ item, onUpdateQuantity, onRemove, showDivider }: CartItemRowProps) {
  return (
    <>
      <div className="flex gap-4 py-6">
        {/* Product Image */}
        <Link href={`/products/${item.slug}`} className="flex-shrink-0">
          <div className="relative w-24 h-32 md:w-28 md:h-36 bg-secondary overflow-hidden">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground text-xs">
                No Image
              </div>
            )}
          </div>
        </Link>

        {/* Product Details */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex justify-between gap-4">
            <div>
              <Link href={`/products/${item.slug}`}>
                <h3 className="font-medium text-sm md:text-base uppercase tracking-wide hover:underline line-clamp-1">
                  {item.name}
                </h3>
              </Link>
              {(item.size || item.color) && (
                <p className="text-sm text-muted-foreground mt-1">
                  {[item.color, item.size].filter(Boolean).join(' / ')}
                </p>
              )}
            </div>
            <button 
              onClick={async () => {
                  onRemove(item.id)
                  try {
                      const { removeCartItem } = await import('@/lib/services/cart')
                      await removeCartItem(item.productId, item.variantId || null)
                  } catch (e) {
                      console.error('Failed to remove item', e)
                  }
              }}
              className="text-muted-foreground hover:text-destructive transition-colors p-1"
              aria-label="Remove item"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-end justify-between mt-auto pt-2">
            {/* Quantity Controls */}
            <div className="flex items-center border">
              <button 
                onClick={async () => {
                    onUpdateQuantity(item.id, item.quantity - 1)
                    try {
                        const { updateCartItem } = await import('@/lib/services/cart')
                        await updateCartItem(item.productId, item.variantId || null, item.quantity - 1)
                    } catch (e) {
                        console.error('Failed to update cart', e)
                    }
                }}
                disabled={item.quantity <= 1}
                className="p-2 hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-10 text-center text-sm font-medium">
                {item.quantity}
              </span>
              <button 
                onClick={async () => {
                    onUpdateQuantity(item.id, item.quantity + 1)
                     try {
                        const { updateCartItem } = await import('@/lib/services/cart')
                        await updateCartItem(item.productId, item.variantId || null, item.quantity + 1)
                    } catch (e) {
                        console.error('Failed to update cart', e)
                    }
                }}
                disabled={item.quantity >= item.maxStock}
                className="p-2 hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Increase quantity"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            {/* Price */}
            <div className="text-right">
              <p className="font-semibold">
                ₹{(item.price * item.quantity).toLocaleString('en-IN')}
              </p>
              {item.quantity > 1 && (
                <p className="text-xs text-muted-foreground">
                  ₹{item.price.toLocaleString('en-IN')} each
                </p>
              )}
            </div>
          </div>

          {item.quantity >= item.maxStock && (
            <p className="text-xs text-amber-600">
              Max quantity reached
            </p>
          )}
        </div>
      </div>
      {showDivider && <Separator />}
    </>
  )
}
