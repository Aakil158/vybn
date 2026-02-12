import { NextRequest, NextResponse } from 'next/server'
import { verifyRazorpayPayment } from '@/lib/services/razorpay'
import { createOrder, updatePaymentStatus } from '@/lib/services/orders'
import { createClient } from '@/utils/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderData,
    } = await request.json()

    // Verify the payment signature
    const isValid = await verifyRazorpayPayment(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    )

    if (!isValid) {
      return NextResponse.json(
        { error: 'Payment verification failed' },
        { status: 400 }
      )
    }

    // Get user
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // -----------------------------
    // Additional Safety: Re-validate coupon server-side
    // -----------------------------
    let finalDiscountAmount = 0
    let couponId = null
    const subtotal = Number(orderData.subtotal || 0)
    const walletAmountUsed = Number(orderData.walletAmountUsed || 0)

    if (orderData.couponCode) {
      const { data: coupon, error: couponError } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', orderData.couponCode.toUpperCase())
        .single()

      if (coupon && !couponError) {
        const isExpired = coupon.expiry_at && new Date(coupon.expiry_at) < new Date()
        const limitReached = coupon.usage_limit && coupon.used_count >= coupon.usage_limit
        const validAmount = subtotal >= coupon.min_order_value

        if (!isExpired && !limitReached && validAmount) {
          couponId = coupon.id
          if (coupon.discount_type === 'percent') {
            finalDiscountAmount = (subtotal * coupon.value) / 100
            if (coupon.max_discount && finalDiscountAmount > coupon.max_discount) {
              finalDiscountAmount = coupon.max_discount
            }
          } else {
            finalDiscountAmount = coupon.value
          }
          finalDiscountAmount = Math.min(finalDiscountAmount, subtotal)
        }
      }
    }

    // Create the order
    const order = await createOrder({
      ...orderData,
      subtotal,
      couponDiscount: finalDiscountAmount, // Override with server calculated value
      walletAmountUsed: walletAmountUsed,
      totalAmount: Math.max(0, subtotal + (Number(orderData.shippingAmount) || 0) - finalDiscountAmount - walletAmountUsed),
      userId: user?.id,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      paymentMethod: 'razorpay',
      orderSource: 'online',
    })

    // Update payment status to paid
    await updatePaymentStatus(order.id, 'paid', razorpay_payment_id)

    // -----------------------------
    // Record Coupon Usage
    // -----------------------------
    if (couponId && user?.id) {
      await supabase.from('coupon_usage').insert({
        coupon_id: couponId,
        user_id: user.id,
        order_id: order.id,
        discount_applied: finalDiscountAmount
      });

      // Increment count
      await supabase.rpc('increment_coupon_usage', { coupon_id_param: couponId });
    }

    // -----------------------------
    // Dedudct Wallet Credits
    // -----------------------------
    if (walletAmountUsed > 0 && user?.id) {
      const { debitWallet } = await import('@/lib/services/wallet')
      await debitWallet(
        user.id,
        walletAmountUsed,
        `Used credits for order ${order.order_number}`,
        'order',
        order.id
      )
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.order_number,
    })
  } catch (error) {
    console.error('Payment verification error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Payment verification failed' },
      { status: 500 }
    )
  }
}
