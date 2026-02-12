import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { code, amount } = await req.json()
    const supabase = await createClient()

    if (!code) {
      return NextResponse.json({ error: 'Coupon code is required' }, { status: 400 })
    }

    // Fetch coupon
    const { data: coupon, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .single()

    if (error || !coupon) {
      return NextResponse.json({ error: 'Invalid coupon code' }, { status: 404 })
    }

    // Check expiry
    if (coupon.expiry_at && new Date(coupon.expiry_at) < new Date()) {
      return NextResponse.json({ error: 'Coupon has expired' }, { status: 400 })
    }

    // Check usage limit
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      return NextResponse.json({ error: 'Coupon usage limit reached' }, { status: 400 })
    }

    // Check minimum order value
    if (amount < coupon.min_order_value) {
      return NextResponse.json({ 
        error: `Minimum order value of ₹${coupon.min_order_value} required for this coupon` 
      }, { status: 400 })
    }

    // Calculate discount
    let discount = 0
    if (coupon.discount_type === 'percent') {
      discount = (amount * coupon.value) / 100
      if (coupon.max_discount && discount > coupon.max_discount) {
        discount = coupon.max_discount
      }
    } else {
      discount = coupon.value
    }

    // Cap discount at total amount
    discount = Math.min(discount, amount)

    return NextResponse.json({
      valid: true,
      couponId: coupon.id,
      code: coupon.code,
      discountType: coupon.discount_type,
      discountValue: coupon.value,
      discountAmount: discount
    })

  } catch (err) {
    console.error('Coupon validation error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
