'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import {
  getOrderById,
  getUserOrders,
  getOrderByNumber,
  updateOrderStatus,
  getOrderStats
} from '@/lib/services/orders'
import { OrderStatus } from '@/lib/types/order'

// ==========================================
// ORDER ACTIONS (Customer-facing)
// ==========================================

export async function getMyOrders(options?: {
  status?: string
  limit?: number
  page?: number
}) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, orders: [], count: 0 }
    }

    const offset = (options?.page && options?.limit) ? (options.page - 1) * options.limit : 0

    const result = await getUserOrders(user.id, {
      status: options?.status as OrderStatus,
      limit: options?.limit,
      offset
    })
    return { success: true, orders: result.orders, count: result.count }

  } catch (error) {
    console.error('Get my orders error:', error)
    return { success: false, orders: [], count: 0 }
  }
}

export async function getOrderDetails(orderId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    const order = await getOrderById(orderId)

    if (!order) {
      return { success: false, error: 'Order not found' }
    }

    // Verify ownership or admin
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (order.user_id !== user.id && userData?.role !== 'admin' && userData?.role !== 'seller') {
      return { success: false, error: 'Unauthorized' }
    }

    return { success: true, order }

  } catch (error) {
    console.error('Get order details error:', error)
    return { success: false, error: 'Failed to get order' }
  }
}

export async function trackOrder(orderNumber: string) {
  try {
    const order = await getOrderByNumber(orderNumber)

    if (!order) {
      return { success: false, error: 'Order not found' }
    }

    // Get tracking history
    const supabase = await createClient()
    const { data: history } = await supabase
      .from('order_status_history')
      .select('*')
      .eq('order_id', order.id)
      .order('created_at', { ascending: true })

    return {
      success: true,
      tracking: {
        orderNumber: order.order_number,
        status: order.order_status,
        trackingNumber: order.bluedart_tracking_number,
        shippingCarrier: 'BlueDart', 
        estimatedDelivery: order.estimated_delivery_date,
        shippingAddress: order.shipping_address_snapshot,
        history: history || []
      }
    }

  } catch (error) {
    console.error('Track order error:', error)
    return { success: false, error: 'Failed to track order' }
  }
}

// ==========================================
// ADMIN ORDER ACTIONS
// ==========================================

export async function getAdminOrders(filters?: {
  status?: string
  paymentStatus?: string
  search?: string
  limit?: number
  offset?: number
}) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, orders: [], count: 0 }
    }

    // Check if admin/seller
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userData?.role !== 'admin' && userData?.role !== 'seller') {
      return { success: false, error: 'Unauthorized', orders: [], count: 0 }
    }

    let query = supabase
      .from('orders')
      .select(`
        *,
        order_items (
          id,
          product_name,
          quantity,
          unit_price,
          line_total
        )
      `, { count: 'exact' })
      .order('created_at', { ascending: false })

    if (filters?.status) {
      query = query.eq('order_status', filters.status)
    }
    if (filters?.paymentStatus) {
      query = query.eq('payment_status', filters.paymentStatus)
    }
    if (filters?.search) {
      query = query.or(`order_number.ilike.%${filters.search}%,customer_name.ilike.%${filters.search}%,customer_phone.ilike.%${filters.search}%`)
    }
    if (filters?.limit) {
      query = query.limit(filters.limit)
    }
    if (filters?.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1)
    }

    const { data, error, count } = await query

    if (error) {
      console.error('Get admin orders error:', error)
      return { success: false, orders: [], count: 0 }
    }

    return { success: true, orders: data || [], count: count || 0 }

  } catch (error) {
    console.error('Get admin orders error:', error)
    return { success: false, orders: [], count: 0 }
  }
}

export async function updateAdminOrderStatus(
  orderId: string,
  status: string,
  notes?: string
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    // Check if admin/seller
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userData?.role !== 'admin' && userData?.role !== 'seller') {
      return { success: false, error: 'Unauthorized' }
    }

    await updateOrderStatus(orderId, status as any, notes, user.id)

    // Get order for notification
    const order = await getOrderById(orderId)
    
    if (order?.user_id) {
      // Notify customer
      await supabase.from('notifications').insert({
        user_id: order.user_id,
        notification_type: 'order',
        title: 'Order Status Updated',
        message: `Your order ${order.order_number} status has been updated to ${status}.`,
        link: `/account/orders/${orderId}`
      })
    }

    revalidatePath('/admin/orders')
    return { success: true }

  } catch (error) {
    console.error('Update order status error:', error)
    return { success: false, error: 'Failed to update status' }
  }
}

export async function updateShippingInfo(
  orderId: string,
  shippingInfo: {
    trackingNumber?: string
    shippingCarrier?: string
    estimatedDelivery?: string
  }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userData?.role !== 'admin' && userData?.role !== 'seller') {
      return { success: false, error: 'Unauthorized' }
    }

    const { error } = await supabase
      .from('orders')
      .update({
        bluedart_tracking_number: shippingInfo.trackingNumber,
        // shipping_carrier: shippingInfo.shippingCarrier, // Column doesn't exist, ignore for now or add to schema if needed
        estimated_delivery_date: shippingInfo.estimatedDelivery
      })
      .eq('id', orderId)

    if (error) {
      return { success: false, error: 'Failed to update shipping info' }
    }

    // If tracking number added, update status to shipped
    if (shippingInfo.trackingNumber) {
      await updateOrderStatus(orderId, 'shipped', 'Tracking number added', user.id)
      
      const order = await getOrderById(orderId)
      if (order?.user_id) {
        await supabase.from('notifications').insert({
          user_id: order.user_id,
          notification_type: 'shipping',
          title: 'Order Shipped!',
          message: `Your order ${order.order_number} has been shipped. Track it with: ${shippingInfo.trackingNumber}`,
          link: `/track?order=${order.order_number}`
        })
      }
    }

    revalidatePath('/admin/orders')
    return { success: true }

  } catch (error) {
    console.error('Update shipping info error:', error)
    return { success: false, error: 'Failed to update shipping' }
  }
}

export async function getOrderStatistics() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false }
    }

    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userData?.role !== 'admin') {
      return { success: false, error: 'Unauthorized' }
    }

    const stats = await getOrderStats()
    return { success: true, stats }

  } catch (error) {
    console.error('Get order stats error:', error)
    return { success: false }
  }
}

