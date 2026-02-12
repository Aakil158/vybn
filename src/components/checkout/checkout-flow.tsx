"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { AddressSection } from './address-section'
import { CheckoutSummary } from './checkout-summary'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { useCartStore } from '@/lib/store/cart'
import { Loader2, CreditCard, Banknote, Shield, Truck, Gift } from 'lucide-react'
import Script from 'next/script'

interface CheckoutFlowProps {
  userId: string
  userEmail?: string
  userName?: string
  userPhone?: string
  settings?: Record<string, any>
}

declare global {
  interface Window {
    Razorpay: unknown
  }
}

type PaymentMethod = 'razorpay' | 'cod'

export function CheckoutFlow({ userId, userEmail, userName, userPhone, settings }: CheckoutFlowProps) {
  const router = useRouter()
  const [selectedAddressId, setSelectedAddressId] = useState<string>('')
  const [selectedAddress, setSelectedAddress] = useState<Record<string, unknown> | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay')
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null)
  const [walletBalance, setWalletBalance] = useState(0)
  const [useWallet, setUseWallet] = useState(false)

  const items = useCartStore(state => state.items)
  const getCartTotal = useCartStore(state => state.getCartTotal)
  const clearCart = useCartStore(state => state.clearCart)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
    if (userId) {
      import('@/lib/services/wallet').then(m => {
        m.getWalletBalance(userId).then(setWalletBalance)
      })
    }
  }, [userId])

  const shippingCharge = Number(settings?.shipping_charge) || 99
  const freeShippingThreshold = Number(settings?.free_shipping_threshold) || 999

  const subtotal = mounted ? getCartTotal() : 0
  const shipping = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : shippingCharge
  const codFee = 49
  const discountAmount = appliedCoupon?.discountAmount || 0
  
  const totalBeforeWallet = subtotal + shipping + (paymentMethod === 'cod' ? codFee : 0) - discountAmount
  const walletAmountUsed = useWallet ? Math.min(walletBalance, totalBeforeWallet) : 0
  const finalTotal = totalBeforeWallet - walletAmountUsed

  const handleAddressSelect = (addressId: string, address?: any) => {
    setSelectedAddressId(addressId)
    if (address) {
      setSelectedAddress(address)
    }
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      alert('Please select a delivery address')
      return
    }

    if (items.length === 0) {
      alert('Your cart is empty')
      return
    }

    setLoading(true)

    try {
      if (finalTotal === 0) {
        // Fully paid by wallet
        await handleWalletOnlyOrder()
      } else if (paymentMethod === 'cod') {
        await handleCODOrder()
      } else {
        await handleRazorpayOrder()
      }
    } catch (error: any) {
      console.error('Order error:', error)
      alert(error.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleWalletOnlyOrder = async () => {
    const response = await fetch('/api/orders/wallet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map(item => ({
          productId: item.productId,
          variantId: item.variantId,
          name: item.name,
          slug: item.slug,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
        subtotal,
        shippingAmount: shipping,
        totalAmount: finalTotal,
        discountAmount,
        walletAmountUsed,
        couponCode: appliedCoupon?.code,
        shippingAddressId: selectedAddressId,
        shippingAddressSnapshot: selectedAddress,
        customerName: userName,
        customerEmail: userEmail,
        customerPhone: userPhone || (selectedAddress as any)?.phone,
      }),
    })

    if (!response.ok) {
      const data = await response.json()
      throw new Error(data.error || 'Failed to place order')
    }

    const data = await response.json()
    clearCart()
    router.push(`/checkout/success?order=${data.orderNumber}`)
  }

  const handleCODOrder = async () => {
    const response = await fetch('/api/orders/cod', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map(item => ({
          productId: item.productId,
          variantId: item.variantId,
          name: item.name,
          slug: item.slug,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
        subtotal,
        shippingAmount: shipping,
        totalAmount: finalTotal, // Use calculated final total
        discountAmount,
        walletAmountUsed,
        couponCode: appliedCoupon?.code,
        shippingAddressId: selectedAddressId,
        shippingAddressSnapshot: selectedAddress,
        customerName: userName,
        customerEmail: userEmail,
        customerPhone: userPhone || (selectedAddress as any)?.phone,
      }),
    })

    if (!response.ok) {
      const data = await response.json()
      throw new Error(data.error || 'Failed to place COD order')
    }

    const data = await response.json()
    clearCart()
    router.push(`/checkout/success?order=${data.orderNumber}`)
  }

  const handleRazorpayOrder = async () => {
    // Create Razorpay order with the final discounted amount
    const createOrderRes = await fetch('/api/payments/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: finalTotal }),
    })

    if (!createOrderRes.ok) {
      throw new Error('Failed to create payment order')
    }

    const order = await createOrderRes.json()

    // Open Razorpay checkout
    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: "VYBN",
      description: "Premium Streetwear Order",
      order_id: order.id,
      handler: async function (response: {
        razorpay_order_id: string
        razorpay_payment_id: string
        razorpay_signature: string
      }) {
        // Verify payment and create order
        const verifyRes = await fetch('/api/payments/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            orderData: {
              items: items.map(item => ({
                productId: item.productId,
                variantId: item.variantId,
                name: item.name,
                slug: item.slug,
                price: item.price,
                quantity: item.quantity,
                size: item.size,
                color: item.color,
              })),
              subtotal,
              shippingAmount: shipping,
              totalAmount: finalTotal,
              discountAmount,
              walletAmountUsed,
              couponCode: appliedCoupon?.code,
              shippingAddressId: selectedAddressId,
              shippingAddressSnapshot: selectedAddress,
              customerName: userName,
              customerEmail: userEmail,
              customerPhone: userPhone || (selectedAddress as any)?.phone,
            },
          }),
        })

        if (verifyRes.ok) {
          const data = await verifyRes.json()
          clearCart()
          router.push(`/checkout/success?order=${data.orderNumber}`)
        } else {
          const data = await verifyRes.json()
          alert(data.error || 'Payment verification failed. Please contact support.')
        }
      },
      prefill: {
        name: userName,
        email: userEmail,
        contact: userPhone || "",
      },
      theme: {
        color: "#000000",
      },
    }

    const rzp = new (window as any).Razorpay(options)
    rzp.open()
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />
      <div className="grid lg:grid-cols-3 gap-10 max-w-7xl mx-auto">
        <div className="lg:col-span-2 space-y-12">
          {/* Step 1: Address Selection */}
          <section className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center text-sm font-black">01</span>
              <h2 className="text-2xl font-black uppercase tracking-tighter">Delivery Address</h2>
            </div>
            <AddressSection userId={userId} onSelect={handleAddressSelect} />
          </section>

          {/* Step 2: Payment Method */}
          <section className={`space-y-6 transition-all duration-500 ${!selectedAddressId ? 'opacity-30 grayscale pointer-events-none' : 'opacity-100'}`}>
            <div className="flex items-center gap-4 text-balance">
              <span className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center text-sm font-black shrink-0">02</span>
              <h2 className="text-2xl font-black uppercase tracking-tighter">Payment & Rewards</h2>
            </div>

            {/* Wallet Integration */}
            {walletBalance > 0 && (
              <div className={`p-6 rounded-2xl border-2 transition-all ${useWallet ? 'border-primary bg-primary/5' : 'border-secondary bg-secondary/20'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                      <Gift className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-black uppercase tracking-tighter">Wallet Credits</h4>
                      <p className="text-xs font-bold text-muted-foreground uppercase">Available: ₹{walletBalance.toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                  <Button 
                    variant={useWallet ? "default" : "outline"} 
                    size="sm"
                    className="rounded-full font-black uppercase text-[10px] px-6"
                    onClick={() => setUseWallet(!useWallet)}
                  >
                    {useWallet ? 'Applied' : 'Apply Credits'}
                  </Button>
                </div>
                {useWallet && (
                  <div className="mt-4 pt-4 border-t border-primary/10 flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-primary">
                    <span>Amount to be deducted:</span>
                    <span>- ₹{walletAmountUsed.toLocaleString('en-IN')}</span>
                  </div>
                )}
              </div>
            )}

            <RadioGroup
              value={paymentMethod}
              onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
              className={`grid gap-4 sm:grid-cols-2 ${finalTotal === 0 ? 'opacity-30 pointer-events-none' : ''}`}
            >
              {/* Razorpay Option */}
              <Label 
                htmlFor="razorpay" 
                className={`border-2 rounded-xl p-6 cursor-pointer transition-all flex flex-col gap-4 ${paymentMethod === 'razorpay' ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10' : 'hover:border-primary/50'}`}
              >
                <div className="flex justify-between items-center">
                  <CreditCard className={`h-6 w-6 ${paymentMethod === 'razorpay' ? 'text-primary' : 'text-muted-foreground'}`} />
                  <RadioGroupItem value="razorpay" id="razorpay" />
                </div>
                <div>
                  <span className="font-black uppercase tracking-widest text-xs">Pay Online</span>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase mt-1">
                    Cards, UPI, Net Banking
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-auto pt-2 border-t border-primary/10 text-[8px] font-black uppercase tracking-widest text-muted-foreground">
                  <Shield className="h-3 w-3" />
                  Secured by Razorpay
                </div>
              </Label>

              {/* COD Option */}
              <Label 
                htmlFor="cod" 
                className={`border-2 rounded-xl p-6 cursor-pointer transition-all flex flex-col gap-4 ${paymentMethod === 'cod' ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10' : 'hover:border-primary/50'}`}
              >
                <div className="flex justify-between items-center">
                  <Banknote className={`h-6 w-6 ${paymentMethod === 'cod' ? 'text-primary' : 'text-muted-foreground'}`} />
                  <RadioGroupItem value="cod" id="cod" />
                </div>
                <div>
                  <span className="font-black uppercase tracking-widest text-xs">Cash on Delivery</span>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase mt-1">
                    Pay when your order arrives
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-auto pt-2 border-t border-primary/10 text-[8px] font-black uppercase tracking-widest text-amber-600">
                  <Truck className="h-3 w-3" />
                  ₹49 handling fee applies
                </div>
              </Label>
            </RadioGroup>

            {/* Place Order Button */}
            <div className="pt-8">
              <Button
                onClick={handlePlaceOrder}
                disabled={loading || !selectedAddressId}
                className="w-full h-16 uppercase font-black tracking-widest text-lg rounded-xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-95"
                size="lg"
              >
                {loading ? (
                  <Loader2 className="animate-spin h-6 w-6" />
                ) : (
                  `Confirm Order • ₹${finalTotal.toLocaleString('en-IN')}`
                )}
              </Button>
              <p className="text-[10px] text-center text-muted-foreground font-bold uppercase mt-4 tracking-widest">
                By placing this order, you agree to our <span className="text-foreground underline decoration-primary/50">Terms of Service</span>
              </p>
            </div>
          </section>
        </div>

        <div className="lg:col-span-1">
          <CheckoutSummary
            codSelected={paymentMethod === 'cod'}
            codFee={49}
            walletDeduction={walletAmountUsed}
            onCouponApply={(data) => setAppliedCoupon(data)}
          />
        </div>
      </div>
    </>
  )
}
