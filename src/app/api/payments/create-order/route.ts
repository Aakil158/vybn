import { NextRequest, NextResponse } from 'next/server'
import { createRazorpayOrder } from '@/lib/services/razorpay'

export async function POST(request: NextRequest) {
  try {
    const { amount } = await request.json()

    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      )
    }

    const order = await createRazorpayOrder(amount)

    return NextResponse.json(order)
  } catch (error) {
    console.error('Payment order creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create payment order' },
      { status: 500 }
    )
  }
}
