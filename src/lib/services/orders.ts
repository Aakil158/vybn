"use server"

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { CartItem } from '@/lib/store/cart'
import type { Order, OrderItem, OrderStatus, PaymentStatus, OrderSource, AddressSnapshot } from '@/lib/types/order'
import { completeReferral } from './referrals'

// ==========================================
// ORDER CREATION
// ==========================================

interface CreateOrderParams {
  userId?: string  // Optional for guest checkout
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  items: CartItem[]
  subtotal: number
  discountAmount?: number
  couponCode?: string
  couponDiscount?: number
  shippingCost?: number
  taxAmount?: number
  taxBreakdown?: { cgst: number; sgst: number; igst: number }
  totalAmount: number
  shippingAddressId?: string
  billingAddressId?: string
  shippingAddressSnapshot?: AddressSnapshot
  billingAddressSnapshot?: AddressSnapshot
  shippingMethod?: string
  paymentMethod?: string
  orderSource?: OrderSource
  branchId?: string
  counterId?: string
  sellerId?: string
  razorpayOrderId?: string
  razorpayPaymentId?: string
  razorpaySignature?: string
  deliveryNotes?: string
  orderNotes?: string
  paperBagCharges?: number
  walletAmountUsed?: number
  settings?: Record<string, any>
}

export async function createOrder(params: CreateOrderParams): Promise<Order> {
  const supabase = await createClient()

  // Calculate Shipping based on settings (if provided) or fetch from DB
  let settings = params.settings

  if (!settings) {
     const { data: settingsData } = await supabase
      .from('settings')
      .select('key, value')
      .in('key', ['shipping_charge', 'free_shipping_threshold'])
    
    if (settingsData) {
      settings = settingsData.reduce((acc, { key, value }) => ({ ...acc, [key]: value }), {})
    }
  }

  const shippingCharge = Number(settings?.shipping_charge) || 99
  const freeShippingThreshold = Number(settings?.free_shipping_threshold) || 999
  
  // Logic: 
  // If subtotal >= threshold, shipping is 0
  // Else, shipping is shippingCharge
  
  let calculatedShipping = 0
  if (params.subtotal > 0 && params.subtotal < freeShippingThreshold) {
    calculatedShipping = shippingCharge
  }

  // Create the order
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: params.userId || null,
      customer_name: params.customerName,
      customer_email: params.customerEmail,
      customer_phone: params.customerPhone,
      order_source: params.orderSource || 'online',
      branch_id: params.branchId,
      counter_id: params.counterId,
      seller_id: params.sellerId,
      order_status: 'pending',
      payment_status: params.razorpayPaymentId ? 'paid' : 'pending',
      payment_method: params.paymentMethod as Order['payment_method'],
      razorpay_order_id: params.razorpayOrderId,
      razorpay_payment_id: params.razorpayPaymentId,
      razorpay_signature: params.razorpaySignature,
      subtotal: params.subtotal,
      discount_amount: params.discountAmount || 0,
      coupon_code: params.couponCode,
      coupon_discount: params.couponDiscount || 0,
      shipping_cost: calculatedShipping,
      tax_amount: params.taxAmount || 0,
      tax_breakdown: params.taxBreakdown,
      total_amount: params.totalAmount,
      shipping_address_id: params.shippingAddressId,
      billing_address_id: params.billingAddressId,
      shipping_address_snapshot: params.shippingAddressSnapshot,
      billing_address_snapshot: params.billingAddressSnapshot,
      shipping_method: params.shippingMethod,
      delivery_notes: params.deliveryNotes,
      order_notes: params.orderNotes,
      paper_bag_charges: params.paperBagCharges || 0,
      // wallet_amount_used: params.walletAmountUsed || 0, // Column missing in DB
    })
    .select()
    .single()

  if (orderError) {
    console.error('Error creating order:', orderError)
    throw new Error('Failed to create order')
  }

  // Create order items
  const orderItems = params.items.map(item => ({
    order_id: order.id,
    product_id: item.productId,
    variant_id: item.variantId || null,
    product_name: item.name,
    variant_attributes: item.variantAttributes || (item.size || item.color ? { size: item.size, color: item.color } : null),
    sku: item.slug, // Use slug as fallback for SKU
    quantity: item.quantity,
    unit_price: item.price,
    discount_per_unit: 0,
    line_total: item.price * item.quantity,
  }))

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItems)

  if (itemsError) {
    console.error('Error creating order items:', itemsError)
    throw new Error('Failed to create order items')
  }

  // Add status history entry
  await addOrderStatusHistory(order.id, 'pending', 'Order created', params.userId)

  // Generate Invoice asynchronously
  try {
    // Fetch settings
    const { data: settings } = await supabase
      .from('settings')
      .select('*')
      .in('key', ['store_name', 'store_address', 'store_email', 'store_phone', 'return_window_days'])

    // Fetch full order
    const fullOrder = await getOrderById(order.id)

    if (fullOrder) {
      // Dynamic import to avoid potential circular dependencies
      const { generateInvoicePDF, uploadInvoiceToStorage } = (await import('./invoice')) as any;
      const pdfBuffer = await generateInvoicePDF(fullOrder, settings)

      const storageUserId = params.userId || 'guest'
      const invoicePath = await uploadInvoiceToStorage(order.id, storageUserId, pdfBuffer)

      if (invoicePath) {
        await supabase.from('orders').update({ invoice_url: invoicePath }).eq('id', order.id)
      }
    }
  } catch (err) {
    console.error('Error generating invoice:', err)
  }

  return order as Order
}

// ==========================================
// ORDER RETRIEVAL
// ==========================================

export async function getOrderById(orderId: string): Promise<Order | null> {
  // Use admin client to bypass RLS for joined addresses and user details
  const supabase = await createAdminClient()

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      items:order_items(*),
      status_history:order_status_history(*),
      shipping_address:shipping_address_id(*),
      billing_address:billing_address_id(*),
      user:user_id(full_name, email, phone)
    `)
    .eq('id', orderId)
    .single()

  if (error) {
    console.error('Error fetching order:', error)
    return null
  }

  return data as Order
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  // Use admin client to bypass RLS for joined addresses and user details
  const supabase = await createAdminClient()

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      items:order_items(*),
      status_history:order_status_history(*),
      shipping_address:shipping_address_id(*),
      billing_address:billing_address_id(*),
      user:user_id(full_name, email, phone)
    `)
    .eq('order_number', orderNumber)
    .single()

  if (error) {
    console.error('Error fetching order:', error)
    return null
  }

  return data as Order
}

export async function getUserOrders(
  userId: string,
  options?: {
    status?: OrderStatus
    limit?: number
    offset?: number
  }
): Promise<{ orders: Order[]; count: number }> {
  const supabase = await createClient()

  let query = supabase
    .from('orders')
    .select(`
      *,
      items:order_items(*)
    `, { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (options?.status) {
    query = query.eq('order_status', options.status)
  }

  if (options?.limit) {
    query = query.limit(options.limit)
  }

  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 10) - 1)
  }

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching user orders:', error)
    return { orders: [], count: 0 }
  }

  return { orders: data as Order[], count: count || 0 }
}

// Admin: Get all orders with filters
export async function getAllOrders(options?: {
  status?: OrderStatus
  paymentStatus?: PaymentStatus
  source?: OrderSource
  branchId?: string
  startDate?: string
  endDate?: string
  search?: string
  limit?: number
  offset?: number
}): Promise<{ orders: Order[]; count: number }> {
  // Use admin client to bypass RLS for joined user details
  const supabase = await createAdminClient()

  let query = supabase
    .from('orders')
    .select(`
      *,
      items:order_items(count),
      user:user_id(full_name, email, phone)
    `, { count: 'exact' })
    .order('created_at', { ascending: false })

  if (options?.status) {
    query = query.eq('order_status', options.status)
  }

  if (options?.paymentStatus) {
    query = query.eq('payment_status', options.paymentStatus)
  }

  if (options?.source) {
    query = query.eq('order_source', options.source)
  }

  if (options?.branchId) {
    query = query.eq('branch_id', options.branchId)
  }

  if (options?.startDate) {
    query = query.gte('created_at', options.startDate)
  }

  if (options?.endDate) {
    query = query.lte('created_at', options.endDate)
  }

  if (options?.search) {
    query = query.or(`order_number.ilike.%${options.search}%,customer_name.ilike.%${options.search}%,customer_phone.ilike.%${options.search}%`)
  }

  const limit = options?.limit || 20
  const offset = options?.offset || 0
  query = query.range(offset, offset + limit - 1)

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching orders:', error)
    return { orders: [], count: 0 }
  }

  return { orders: data as Order[], count: count || 0 }
}

// ==========================================
// ORDER STATUS MANAGEMENT
// ==========================================

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  notes?: string,
  changedBy?: string
): Promise<boolean> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('orders')
    .update({
      order_status: status,
      updated_at: new Date().toISOString()
    })
    .eq('id', orderId)

  if (error) {
    console.error('Error updating order status:', error)
    return false
  }

  // Add to status history
  await addOrderStatusHistory(orderId, status, notes, changedBy)

  // Trigger referral completion if delivered (fallback for COD or manual updates)
  if (status === 'delivered') {
    try {
      const { data: order } = await supabase
        .from('orders')
        .select('user_id')
        .eq('id', orderId)
        .single()

      if (order?.user_id) {
        await completeReferral(order.user_id)
      }
    } catch (err) {
      console.error('Error in post-delivery referral processing:', err)
    }
  }

  return true
}

export async function updatePaymentStatus(
  orderId: string,
  status: PaymentStatus,
  razorpayPaymentId?: string
): Promise<boolean> {
  const supabase = await createClient()

  const updateData: Record<string, unknown> = {
    payment_status: status,
    updated_at: new Date().toISOString()
  }

  if (razorpayPaymentId) {
    updateData.razorpay_payment_id = razorpayPaymentId
  }

  const { error } = await supabase
    .from('orders')
    .update(updateData)
    .eq('id', orderId)

  if (error) {
    console.error('Error updating payment status:', error)
    return false
  }

  // Trigger referral completion if paid
  if (status === 'paid') {
    try {
      const { data: order } = await supabase
        .from('orders')
        .select('user_id')
        .eq('id', orderId)
        .single()

      if (order?.user_id) {
        await completeReferral(order.user_id)
      }
    } catch (err) {
      console.error('Error in post-payment referral processing:', err)
    }
  }

  return true
}

async function addOrderStatusHistory(
  orderId: string,
  status: string,
  notes?: string,
  changedBy?: string
): Promise<void> {
  const supabase = await createClient()

  await supabase
    .from('order_status_history')
    .insert({
      order_id: orderId,
      status,
      notes,
      changed_by: changedBy,
    })
}

// ==========================================
// TRACKING & SHIPPING
// ==========================================

export async function updateShippingInfo(
  orderId: string,
  trackingNumber: string,
  awbNumber?: string,
  estimatedDeliveryDate?: string
): Promise<boolean> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('orders')
    .update({
      bluedart_tracking_number: trackingNumber,
      bluedart_awb: awbNumber,
      estimated_delivery_date: estimatedDeliveryDate,
      order_status: 'shipped',
      updated_at: new Date().toISOString()
    })
    .eq('id', orderId)

  if (error) {
    console.error('Error updating shipping info:', error)
    return false
  }

  await addOrderStatusHistory(orderId, 'shipped', `Tracking: ${trackingNumber}`)
  return true
}

// ==========================================
// ORDER TRACKING (PUBLIC)
// ==========================================

export async function trackOrderByNumberAndPhone(
  orderNumber: string,
  phone: string
): Promise<Order | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('orders')
    .select(`
      order_number,
      order_status,
      payment_status,
      created_at,
      estimated_delivery_date,
      bluedart_tracking_number,
      shipping_method,
      status_history:order_status_history(status, created_at)
    `)
    .eq('order_number', orderNumber)
    .eq('customer_phone', phone)
    .single()

  if (error) {
    console.error('Error tracking order:', error)
    return null
  }

  return data as Order
}

// ==========================================
// ORDER STATISTICS
// ==========================================

export async function getOrderStats(options?: {
  branchId?: string
  startDate?: string
  endDate?: string
}): Promise<{
  totalOrders: number
  pendingOrders: number
  shippedOrders: number
  deliveredOrders: number
  cancelledOrders: number
  totalRevenue: number
}> {
  const supabase = await createClient()

  let query = supabase
    .from('orders')
    .select('order_status, total_amount, payment_status')

  if (options?.branchId) {
    query = query.eq('branch_id', options.branchId)
  }

  if (options?.startDate) {
    query = query.gte('created_at', options.startDate)
  }

  if (options?.endDate) {
    query = query.lte('created_at', options.endDate)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching order stats:', error)
    return {
      totalOrders: 0,
      pendingOrders: 0,
      shippedOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0,
      totalRevenue: 0
    }
  }

  const stats = data.reduce((acc, order) => {
    acc.totalOrders++

    if (order.order_status === 'pending') acc.pendingOrders++
    if (order.order_status === 'shipped') acc.shippedOrders++
    if (order.order_status === 'delivered') acc.deliveredOrders++
    if (order.order_status === 'cancelled') acc.cancelledOrders++

    // Only count revenue from paid orders
    if (order.payment_status === 'paid') {
      acc.totalRevenue += Number(order.total_amount) || 0
    }

    return acc
  }, {
    totalOrders: 0,
    pendingOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
    totalRevenue: 0
  })

  return stats
}

// ==========================================
// INVOICE
// ==========================================

// Admin: Full Update Order (including items)
export async function updateOrder(orderId: string, params: Partial<CreateOrderParams>): Promise<boolean> {
  const supabase = await createClient()

  // 1. Update order main record
  const orderUpdate: any = {
    updated_at: new Date().toISOString()
  }

  if (params.customerName !== undefined) orderUpdate.customer_name = params.customerName
  if (params.customerEmail !== undefined) orderUpdate.customer_email = params.customerEmail
  if (params.customerPhone !== undefined) orderUpdate.customer_phone = params.customerPhone
  if (params.subtotal !== undefined) orderUpdate.subtotal = params.subtotal
  if (params.discountAmount !== undefined) orderUpdate.discount_amount = params.discountAmount
  if (params.couponCode !== undefined) orderUpdate.coupon_code = params.couponCode
  if (params.couponDiscount !== undefined) orderUpdate.coupon_discount = params.couponDiscount
  if (params.shippingCost !== undefined) orderUpdate.shipping_cost = params.shippingCost
  if (params.taxAmount !== undefined) orderUpdate.tax_amount = params.taxAmount
  if (params.taxBreakdown !== undefined) orderUpdate.tax_breakdown = params.taxBreakdown
  if (params.totalAmount !== undefined) orderUpdate.total_amount = params.totalAmount
  if (params.shippingAddressSnapshot !== undefined) orderUpdate.shipping_address_snapshot = params.shippingAddressSnapshot
  if (params.billingAddressSnapshot !== undefined) orderUpdate.billing_address_snapshot = params.billingAddressSnapshot
  if (params.paymentMethod !== undefined) orderUpdate.payment_method = params.paymentMethod
  if (params.deliveryNotes !== undefined) orderUpdate.delivery_notes = params.deliveryNotes
  if (params.orderNotes !== undefined) orderUpdate.order_notes = params.orderNotes
  if (params.paperBagCharges !== undefined) orderUpdate.paper_bag_charges = params.paperBagCharges

  const { error: orderError } = await supabase
    .from('orders')
    .update(orderUpdate)
    .eq('id', orderId)

  if (orderError) {
    console.error('Error updating order:', orderError)
    return false
  }

  // 2. Update items if provided (Replace all)
  if (params.items && params.items.length > 0) {
    // Delete existing items
    const { error: deleteError } = await supabase
      .from('order_items')
      .delete()
      .eq('order_id', orderId)

    if (deleteError) {
      console.error('Error deleting old items:', deleteError)
      return false
    }

    // Insert new items
    const orderItems = params.items.map(item => ({
      order_id: orderId,
      product_id: item.productId,
      variant_id: item.variantId || null,
      product_name: item.name,
      variant_attributes: item.size || item.color ? { size: item.size, color: item.color } : null,
      sku: item.slug,
      quantity: item.quantity,
      unit_price: item.price,
      discount_per_unit: 0,
      line_total: item.price * item.quantity,
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems)

    if (itemsError) {
      console.error('Error inserting new items:', itemsError)
      return false
    }
  }

  return true
}

export async function updateInvoiceUrl(orderId: string, invoiceUrl: string): Promise<boolean> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('orders')
    .update({ invoice_url: invoiceUrl })
    .eq('id', orderId)

  if (error) {
    console.error('Error updating invoice URL:', error)
    return false
  }

  return true
}

export async function updateShippingMethod(
  orderId: string,
  method: 'Manual' | 'BlueDart'
): Promise<boolean> {
  const supabase = await createAdminClient()

  const { error } = await supabase
    .from('orders')
    .update({ shipping_method: method })
    .eq('id', orderId)

  if (error) {
    console.error('Error updating shipping method:', error)
    return false
  }

  return true
}
