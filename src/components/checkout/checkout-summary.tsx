"use client"

import { useCartStore } from '@/lib/store/cart'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { ShoppingBag, ChevronRight, CheckCircle2, XCircle, Tag, Loader2, Gift, X } from 'lucide-react'

interface CheckoutSummaryProps {
  codSelected?: boolean
  codFee?: number
  walletDeduction?: number
  onCouponApply?: (data: any) => void
}

export function CheckoutSummary({
  codSelected,
  codFee = 0,
  walletDeduction = 0,
  onCouponApply
}: CheckoutSummaryProps) {
  const [isMounted, setIsMounted] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const items = useCartStore((state) => state.items)
  const getCartTotal = useCartStore((state) => state.getCartTotal)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Loading/hydration state
  if (!isMounted) {
    return (
      <div className="border-2 rounded-lg p-6 sticky top-24 space-y-6 animate-pulse bg-card">
        <div className="h-6 bg-muted rounded w-32" />
        <div className="space-y-3">
          <div className="h-16 bg-muted rounded" />
          <div className="h-16 bg-muted rounded" />
        </div>
        <div className="h-10 bg-muted rounded" />
      </div>
    )
  }

  const subtotal = getCartTotal()
  const shipping = subtotal >= 999 ? 0 : 99
  const codCharge = codSelected ? codFee : 0
  
  const handleApplyCoupon = async () => {
    if (!couponCode) return
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, amount: subtotal })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to validate coupon')
      }

      setAppliedCoupon(data)
      onCouponApply?.(data)
      setCouponCode('')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
    onCouponApply?.(null)
    setError(null)
  }

  const discountAmount = appliedCoupon?.discountAmount || 0
  const finalTotal = subtotal + shipping + codCharge - discountAmount

  if (items.length === 0) {
     return (
       <div className="p-6 border-2 border-dashed rounded-lg bg-secondary/10">
         <p className="text-muted-foreground text-center font-bold uppercase tracking-widest text-xs">Your cart is empty.</p>
       </div>
     )
  }

  return (
    <div className="border-2 rounded-lg p-6 sticky top-24 space-y-6 bg-card">
      <h3 className="font-black uppercase tracking-widest text-sm">Order Summary</h3>
      
      <ScrollArea className="h-[300px] pr-4">
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="flex gap-4 group">
              <div className="relative h-20 w-16 bg-secondary flex-shrink-0 overflow-hidden rounded-md border-2">
                {item.image && (
                  <Image src={item.image} alt={item.name} fill className="object-cover transition-transform group-hover:scale-110" />
                )}
              </div>
              <div className="flex-1 text-sm">
                <p className="font-black uppercase tracking-tight line-clamp-1">{item.name}</p>
                <div className="text-muted-foreground text-[10px] font-bold uppercase mt-0.5 space-x-2">
                  <span>Size: {item.size}</span>
                  {item.color && (
                    <>
                      <span>|</span>
                      <span>{item.color}</span>
                    </>
                  )}
                </div>
                <div className="flex justify-between items-end mt-2">
                  <span className="text-[10px] font-black uppercase text-muted-foreground">Qty: {item.quantity}</span>
                  <span className="font-black text-md">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <Separator className="bg-muted-foreground/10" />

      {/* Coupon Section */}
      {!appliedCoupon ? (
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input 
              placeholder="ENTER PROMO CODE" 
              value={couponCode} 
              onChange={(e) => setCouponCode(e.target.value)} 
              disabled={loading}
              className="bg-background h-10 rounded-md border-2 border-dashed font-bold uppercase tracking-widest text-xs focus-visible:ring-0 focus-visible:border-primary"
            />
            <Button 
              variant="default" 
              onClick={handleApplyCoupon} 
              disabled={loading || !couponCode}
              className="h-10 px-6 font-black uppercase tracking-tighter"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'APPLY'}
            </Button>
          </div>
          {error && <p className="text-[10px] text-destructive font-bold uppercase tracking-wide">{error}</p>}
        </div>
      ) : (
        <div className="bg-primary/5 border-2 border-primary/20 rounded-md p-3 flex justify-between items-center animate-in zoom-in-95 duration-200">
           <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-primary" />
              <div>
                <p className="text-xs font-black uppercase tracking-widest">{appliedCoupon.code}</p>
                <p className="text-[10px] text-primary font-bold uppercase">Applied Successfully</p>
              </div>
           </div>
           <Button variant="ghost" size="icon" onClick={removeCoupon} className="h-8 w-8 hover:bg-transparent hover:text-destructive">
              <X className="w-4 h-4" />
           </Button>
        </div>
      )}

      <div className="space-y-4 pt-2">
        <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <span>Subtotal</span>
          <span className="text-foreground">₹{subtotal.toLocaleString('en-IN')}</span>
        </div>
        
        {discountAmount > 0 && (
          <div className="flex justify-between text-xs font-black uppercase tracking-widest text-green-600">
            <span className="flex items-center gap-1"><Tag className="w-3 h-3"/> Discount</span>
            <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
          </div>
        )}

        <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <span>Shipping</span>
          <span className={shipping === 0 ? "text-green-600" : "text-foreground"}>
            {shipping === 0 ? "FREE" : `₹${shipping}`}
          </span>
        </div>

        {codSelected && (
          <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <span>COD Handling Fee</span>
            <span className="text-foreground">₹{codFee}</span>
          </div>
        )}
      </div>

      <Separator className="bg-muted-foreground/10 h-0.5" />

      <div className="flex justify-between items-baseline">
        <span className="font-black uppercase tracking-widest text-sm">Total</span>
        <span className="font-black text-2xl tracking-tighter">₹{finalTotal.toLocaleString('en-IN')}</span>
      </div>
      
      <p className="text-[10px] text-muted-foreground font-medium text-center uppercase tracking-widest">
         Inclusive of all taxes
      </p>
    </div>
  )
}
