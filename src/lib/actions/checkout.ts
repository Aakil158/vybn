'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { createRazorpayOrder, verifyRazorpayPayment } from '@/lib/services/razorpay'
import { getCartWithDetails, validateCoupon, calculateShippingCost, clearCart } from './cart'
import { creditWallet, debitWallet, getWalletBalance } from '@/lib/services/wallet'
import { completeReferral } from '@/lib/services/referrals'
import { sendOrderConfirmationEmail } from '@/lib/services/email'
import { sendOrderConfirmationWhatsApp } from '@/lib/services/whatsapp'

// ==========================================
// TYPES
// ==========================================

export interface CheckoutData {
  addressId: string
  paymentMethod: 'razorpay' | 'cod' | 'wallet'
  couponCode?: string
  useWallet?: boolean
  walletAmount?: number
  deliveryNotes?: string
}

export interface OrderResult {
  success: boolean
  error?: string
  orderId?: string
  orderNumber?: string
  razorpayOrderId?: string
  amount?: number
}

// ==========================================
// CREATE ORDER
// ==========================================

export async function createOrder(data: CheckoutData): Promise<OrderResult> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Please login to place order' }
    }

    // Get cart with details
    const cart = await getCartWithDetails()
    
    if (cart.items.length === 0) {
      return { success: false, error: 'Cart is empty' }
    }

    // Validate stock for all items
    for (const item of cart.items) {
      if (item.availableStock < item.quantity) {
        return { 
          success: false, 
          error: `Insufficient stock for ${item.name}. Only ${item.availableStock} available.` 
        }
      }
    }

    // Get address
    const { data: address, error: addressError } = await supabase
      .from('addresses')
      .select('*')
      .eq('id', data.addressId)
      .eq('user_id', user.id)
      .single()

    if (addressError || !address) {
      return { success: false, error: 'Invalid address selected' }
    }

    // Calculate amounts
    let subtotal = cart.subtotal
    let taxAmount = 0

    // Calculate tax
    for (const item of cart.items) {
      const itemTax = (item.price * item.quantity * (item.taxRate || 0)) / 100
      taxAmount += itemTax
    }

    // Apply coupon
    let couponDiscount = 0
    let couponId: string | null = null
    if (data.couponCode) {
      const couponValidation = await validateCoupon(data.couponCode, subtotal)
      if (couponValidation.valid && couponValidation.coupon) {
        couponDiscount = couponValidation.coupon.discount
        couponId = couponValidation.coupon.id
      }
    }

    // Calculate shipping
    const shippingResult = await calculateShippingCost(address.pincode, subtotal)
    if (shippingResult.error) {
      return { success: false, error: shippingResult.error }
    }
    const shippingCost = shippingResult.shippingCost

    // Apply wallet
    let walletDeduction = 0
    if (data.useWallet && data.walletAmount && data.walletAmount > 0) {
      const walletBalance = await getWalletBalance(user.id)
      walletDeduction = Math.min(data.walletAmount, walletBalance)
    }

    // Calculate total
    const total = subtotal - couponDiscount + shippingCost + taxAmount - walletDeduction

    // Prepare order items
    const orderItems = cart.items.map(item => ({
      product_id: item.productId,
      variant_id: item.variantId,
      product_name: item.name,
      variant_attributes: item.variantAttributes,
      sku: item.sku,
      quantity: item.quantity,
      unit_price: item.price,
      tax_rate: item.taxRate || 0,
      tax_amount: (item.price * item.quantity * (item.taxRate || 0)) / 100,
      line_total: item.price * item.quantity + (item.price * item.quantity * (item.taxRate || 0)) / 100
    }))

    // ==========================================
    // RAZORPAY PAYMENT
    // ==========================================
    if (data.paymentMethod === 'razorpay') {
      // Create Razorpay order
      const razorpayOrder = await createRazorpayOrder(total)
      
      if (!razorpayOrder || !razorpayOrder.id) {
        return { success: false, error: 'Failed to create payment order' }
      }

      // Create order with pending payment
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          customer_name: address.full_name,
          customer_email: user.email,
          customer_phone: address.phone,
          order_source: 'online',
          order_status: 'pending',
          payment_status: 'pending',
          payment_method: 'razorpay',
          razorpay_order_id: razorpayOrder.id,
          subtotal,
          coupon_code: data.couponCode || null,
          coupon_discount: couponDiscount,
          shipping_cost: shippingCost,
          tax_amount: taxAmount,
          total_amount: total,
          shipping_address_id: address.id,
          billing_address_id: address.id,
          shipping_address_snapshot: address,
          billing_address_snapshot: address,
          delivery_notes: data.deliveryNotes || null
        })
        .select()
        .single()

      if (orderError || !order) {
        console.error('Order creation error:', orderError)
        return { success: false, error: 'Failed to create order' }
      }

      // Insert order items
      const itemsToInsert = orderItems.map(item => ({
        ...item,
        order_id: order.id
      }))

      await supabase.from('order_items').insert(itemsToInsert)

      // Record coupon usage (will be finalized after payment)
      if (couponId) {
        await supabase.from('coupon_usage').insert({
          coupon_id: couponId,
          user_id: user.id,
          order_id: order.id,
          discount_applied: couponDiscount
        })
      }

      return {
        success: true,
        orderId: order.id,
        orderNumber: order.order_number,
        razorpayOrderId: razorpayOrder.id,
        amount: total
      }
    }

    // ==========================================
    // COD / WALLET PAYMENT
    // ==========================================
    const paymentStatus = data.paymentMethod === 'wallet' && walletDeduction >= total ? 'paid' : 'pending'

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        customer_name: address.full_name,
        customer_email: user.email,
        customer_phone: address.phone,
        order_source: 'online',
        order_status: 'confirmed',
        payment_status: paymentStatus,
        payment_method: data.paymentMethod,
        subtotal,
        coupon_code: data.couponCode || null,
        coupon_discount: couponDiscount,
        shipping_cost: shippingCost,
        tax_amount: taxAmount,
        total_amount: total,
        shipping_address_id: address.id,
        billing_address_id: address.id,
        shipping_address_snapshot: address,
        billing_address_snapshot: address,
        delivery_notes: data.deliveryNotes || null
      })
      .select()
      .single()

    if (orderError || !order) {
      console.error('Order creation error:', orderError)
      return { success: false, error: 'Failed to create order' }
    }

    // Insert order items
    const itemsToInsert = orderItems.map(item => ({
      ...item,
      order_id: order.id
    }))

    await supabase.from('order_items').insert(itemsToInsert)

    // Deduct inventory
    await deductInventory(supabase, cart.items)

    // Deduct wallet if used
    if (walletDeduction > 0) {
      await debitWallet(user.id, walletDeduction, `Payment for order ${order.order_number}`, 'order', order.id)
    }

    // Record and increment coupon usage
    if (couponId) {
      await supabase.from('coupon_usage').insert({
        coupon_id: couponId,
        user_id: user.id,
        order_id: order.id,
        discount_applied: couponDiscount
      })
      await supabase.rpc('increment_coupon_usage', { p_coupon_id: couponId })
    }

    // Clear cart
    await clearCart()

    // Add status history
    await supabase.from('order_status_history').insert({
      order_id: order.id,
      status: 'confirmed',
      notes: 'Order placed successfully',
      changed_by: user.id
    })

    // Process referral rewards
    await processReferralReward(user.id, order.id)

    // Send notifications (async, don't await)
    sendOrderConfirmationEmail(order.id).catch(console.error)
    if (address.phone) {
      sendOrderConfirmationWhatsApp(order.id).catch(console.error)
    }

    revalidatePath('/account/orders')

    return {
      success: true,
      orderId: order.id,
      orderNumber: order.order_number
    }

  } catch (error) {
    console.error('Create order error:', error)
    return { success: false, error: 'Failed to create order' }
  }
}

// ==========================================
// VERIFY RAZORPAY PAYMENT
// ==========================================

export async function verifyPayment(
  orderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): Promise<OrderResult> {
  try {
    const supabase = await createClient()

    // Get order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single()

    if (orderError || !order) {
      return { success: false, error: 'Order not found' }
    }

    // Verify signature
    const isValid = await verifyRazorpayPayment(
      order.razorpay_order_id,
      razorpayPaymentId,
      razorpaySignature
    )

    if (!isValid) {
      // Update order as failed
      await supabase
        .from('orders')
        .update({ 
          payment_status: 'failed',
          order_status: 'cancelled'
        })
        .eq('id', orderId)

      return { success: false, error: 'Payment verification failed' }
    }

    // Update order as paid
    await supabase
      .from('orders')
      .update({
        payment_status: 'paid',
        order_status: 'confirmed',
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature
      })
      .eq('id', orderId)

    // Get order items for inventory deduction
    const { data: orderItems } = await supabase
      .from('order_items')
      .select('product_id, variant_id, quantity')
      .eq('order_id', orderId)

    // Deduct inventory
    if (orderItems) {
      await deductInventory(supabase, orderItems.map(item => ({
        productId: item.product_id,
        variantId: item.variant_id,
        quantity: item.quantity
      })))
    }

    // Clear cart
    await clearCart()

    // Add status history
    await supabase.from('order_status_history').insert({
      order_id: orderId,
      status: 'confirmed',
      notes: 'Payment received via Razorpay'
    })

    // Increment coupon usage if used
    if (order.coupon_code) {
      const { data: coupon } = await supabase
        .from('coupons')
        .select('id')
        .eq('code', order.coupon_code)
        .single()

      if (coupon) {
        await supabase.rpc('increment_coupon_usage', { p_coupon_id: coupon.id })
      }
    }

    // Process referral rewards
    await processReferralReward(order.user_id, orderId)

    // Send notifications
    sendOrderConfirmationEmail(orderId).catch(console.error)
    if (order.customer_phone) {
      sendOrderConfirmationWhatsApp(orderId).catch(console.error)
    }

    revalidatePath('/account/orders')

    return {
      success: true,
      orderId: order.id,
      orderNumber: order.order_number
    }

  } catch (error) {
    console.error('Verify payment error:', error)
    return { success: false, error: 'Payment verification failed' }
  }
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

async function deductInventory(
  supabase: any,
  items: Array<{ productId: string; variantId: string | null; quantity: number }>
) {
  for (const item of items) {
    try {
      if (item.variantId) {
        await supabase.rpc('decrement_variant_stock', {
          p_variant_id: item.variantId,
          p_quantity: item.quantity
        })
      } else {
        await supabase.rpc('decrement_product_stock', {
          p_product_id: item.productId,
          p_quantity: item.quantity
        })
      }

      // Log inventory movement
      await supabase.from('inventory_movements').insert({
        product_id: item.productId,
        variant_id: item.variantId,
        movement_type: 'sale',
        quantity_change: -item.quantity,
        reference_type: 'order',
        notes: 'Order placed'
      })
    } catch (err) {
      console.error('Inventory deduction error:', err)
    }
  }
}

async function processReferralReward(userId: string, orderId: string) {
  try {
    const supabase = await createClient()

    // Check if this is user's first paid order
    const { count } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('payment_status', 'paid')

    if (count !== 1) return // Not first order, skip

    // Complete referral if exists
    await completeReferral(userId, orderId)
  } catch (err) {
    console.error('Referral processing error:', err)
  }
}

// ==========================================
// ORDER CANCELLATION
// ==========================================

export async function cancelOrder(orderId: string, reason?: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    // Get order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .single()

    if (orderError || !order) {
      return { success: false, error: 'Order not found' }
    }

    // Check if cancellable
    if (!['pending', 'confirmed', 'processing'].includes(order.order_status)) {
      return { success: false, error: 'Order cannot be cancelled at this stage' }
    }

    // Update order status
    await supabase
      .from('orders')
      .update({ order_status: 'cancelled' })
      .eq('id', orderId)

    // Restore inventory
    const { data: orderItems } = await supabase
      .from('order_items')
      .select('product_id, variant_id, quantity')
      .eq('order_id', orderId)

    if (orderItems) {
      for (const item of orderItems) {
        try {
          if (item.variant_id) {
            await supabase.rpc('increment_variant_stock', {
              p_variant_id: item.variant_id,
              p_quantity: item.quantity
            })
          } else {
            await supabase.rpc('increment_product_stock', {
              p_product_id: item.product_id,
              p_quantity: item.quantity
            })
          }

          // Log inventory movement
          await supabase.from('inventory_movements').insert({
            product_id: item.product_id,
            variant_id: item.variant_id,
            movement_type: 'return',
            quantity_change: item.quantity,
            reference_type: 'cancellation',
            notes: `Order ${order.order_number} cancelled: ${reason || 'Customer request'}`
          })
        } catch (err) {
          console.error('Inventory restoration error:', err)
        }
      }
    }

    // Refund to wallet if paid
    if (order.payment_status === 'paid') {
      await creditWallet(
        user.id,
        order.total_amount,
        `Refund for cancelled order ${order.order_number}`,
        'refund',
        orderId
      )

      // Update payment status
      await supabase
        .from('orders')
        .update({ payment_status: 'refunded' })
        .eq('id', orderId)

      // Create notification
      await supabase.from('notifications').insert({
        user_id: user.id,
        notification_type: 'refund',
        title: 'Order Cancelled & Refunded',
        message: `₹${order.total_amount} has been credited to your wallet for order ${order.order_number}`,
        link: `/account/orders/${orderId}`
      })
    }

    // Add status history
    await supabase.from('order_status_history').insert({
      order_id: orderId,
      status: 'cancelled',
      notes: reason || 'Customer requested cancellation',
      changed_by: user.id
    })

    revalidatePath('/account/orders')

    return { success: true }

  } catch (error) {
    console.error('Cancel order error:', error)
    return { success: false, error: 'Failed to cancel order' }
  }
}
