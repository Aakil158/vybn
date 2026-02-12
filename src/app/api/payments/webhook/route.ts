import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { updatePaymentStatus, updateOrderStatus } from '@/lib/services/orders'

// Razorpay Webhook handler
export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('x-razorpay-signature')

    if (!signature) {
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
    }

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(body)
      .digest('hex')

    if (signature !== expectedSignature) {
      console.error('Invalid webhook signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    const event = JSON.parse(body)
    const { event: eventType, payload } = event

    switch (eventType) {
      case 'payment.captured':
        // Payment was successful
        await handlePaymentCaptured(payload.payment.entity)
        break

      case 'payment.failed':
        // Payment failed
        await handlePaymentFailed(payload.payment.entity)
        break

      case 'refund.processed':
        // Refund was processed
        await handleRefundProcessed(payload.refund.entity)
        break

      default:
        console.log(`Unhandled event type: ${eventType}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}

async function handlePaymentCaptured(payment: {
  order_id: string
  id: string
  amount: number
}) {
  // Find order by razorpay_order_id and update status
  const { createClient } = await import('@/utils/supabase/server')
  const supabase = await createClient()

  const { data: order } = await supabase
    .from('orders')
    .select('id')
    .eq('razorpay_order_id', payment.order_id)
    .single()

  if (order) {
    await updatePaymentStatus(order.id, 'paid', payment.id)
    await updateOrderStatus(order.id, 'confirmed', 'Payment captured via webhook')
  }
}

async function handlePaymentFailed(payment: {
  order_id: string
  error_code: string
  error_description: string
}) {
  const { createClient } = await import('@/utils/supabase/server')
  const supabase = await createClient()

  const { data: order } = await supabase
    .from('orders')
    .select('id')
    .eq('razorpay_order_id', payment.order_id)
    .single()

  if (order) {
    await updatePaymentStatus(order.id, 'failed')
    await updateOrderStatus(
      order.id, 
      'cancelled', 
      `Payment failed: ${payment.error_description}`
    )
  }
}

async function handleRefundProcessed(refund: {
  payment_id: string
  amount: number
  status: string
}) {
  const { createClient } = await import('@/utils/supabase/server')
  const supabase = await createClient()

  const { data: order } = await supabase
    .from('orders')
    .select('id, total_amount')
    .eq('razorpay_payment_id', refund.payment_id)
    .single()

  if (order) {
    const refundAmount = refund.amount / 100 // Convert from paise
    const isFullRefund = refundAmount >= Number(order.total_amount)

    await updatePaymentStatus(
      order.id, 
      isFullRefund ? 'refunded' : 'partially_refunded'
    )
    await updateOrderStatus(order.id, 'refunded', `Refund of ₹${refundAmount} processed`)
  }
}
