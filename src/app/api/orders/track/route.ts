import { NextRequest, NextResponse } from 'next/server'
import { trackOrderByNumberAndPhone } from '@/lib/services/orders'

// Public order tracking endpoint - no auth required
export async function POST(request: NextRequest) {
  try {
    const { orderNumber, phone } = await request.json()

    if (!orderNumber || !phone) {
      return NextResponse.json(
        { error: 'Order number and phone number are required' },
        { status: 400 }
      )
    }

    // Clean phone number - remove spaces and country code if present
    const cleanPhone = phone.replace(/\s+/g, '').replace(/^\+91/, '')

    const order = await trackOrderByNumberAndPhone(orderNumber, cleanPhone)

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found. Please check your order number and phone number.' },
        { status: 404 }
      )
    }

    return NextResponse.json(order)
  } catch (error) {
    console.error('Order tracking error:', error)
    return NextResponse.json(
      { error: 'Failed to track order' },
      { status: 500 }
    )
  }
}
