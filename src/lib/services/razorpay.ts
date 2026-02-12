"use server"

import Razorpay from 'razorpay'
import crypto from 'crypto'
import shortid from 'shortid'

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

export async function createRazorpayOrder(amount: number) {
  const payment_capture = 1
  const currency = 'INR'
  const options = {
    amount: (amount * 100).toString(),
    currency,
    receipt: shortid.generate(),
    payment_capture,
  }

  try {
    const response = await razorpay.orders.create(options)
    return {
      id: response.id,
      currency: response.currency,
      amount: response.amount,
    }
  } catch (error) {
    console.error('Razorpay Error:', error)
    throw new Error('Could not create order')
  }
}

export async function verifyRazorpayPayment(
  razorpay_order_id: string,
  razorpay_payment_id: string,
  razorpay_signature: string
) {
  const body = razorpay_order_id + '|' + razorpay_payment_id
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(body.toString())
    .digest('hex')

  if (expectedSignature === razorpay_signature) {
    return true
  } else {
    return false
  }
}
