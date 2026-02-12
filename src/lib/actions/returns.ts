'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import {
  createReturn as createReturnService,
  updateReturnStatus as updateReturnStatusService,
  getReturns,
  getReturnById,
  getReturnableOrders,
  getUserReturns
} from '@/lib/services/returns'

// ==========================================
// RETURN ACTIONS
// ==========================================

export interface ReturnItemData {
  orderItemId: string
  productId: string
  variantId?: string
  quantity: number
  reason?: string
  condition?: string
  images?: string[]
}

export async function requestReturn(
  orderId: string,
  reason: string,
  items: ReturnItemData[]
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Please login to request a return' }
    }

    // Verify order belongs to user
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, user_id, order_status')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .single()

    if (orderError || !order) {
      return { success: false, error: 'Order not found' }
    }

    // Check if order is delivered (can only return delivered orders)
    if (order.order_status !== 'delivered') {
      return { success: false, error: 'Only delivered orders can be returned' }
    }

    // Check return window (e.g., 7 days)
    const { data: orderData } = await supabase
      .from('orders')
      .select('delivered_at')
      .eq('id', orderId)
      .single()

    if (orderData?.delivered_at) {
      const deliveredDate = new Date(orderData.delivered_at)
      const returnWindow = 7 // days
      const cutoffDate = new Date(deliveredDate)
      cutoffDate.setDate(cutoffDate.getDate() + returnWindow)

      if (new Date() > cutoffDate) {
        return { success: false, error: 'Return window has expired (7 days from delivery)' }
      }
    }

    // Create return request
    const returnData = await createReturnService(
      orderId,
      user.id,
      reason,
      items
    )

    if (!returnData) {
      return { success: false, error: 'Failed to create return request' }
    }

    // Create notification
    await supabase.from('notifications').insert({
      user_id: user.id,
      notification_type: 'return',
      title: 'Return Request Submitted',
      message: `Your return request for order has been submitted. We'll review it shortly.`,
      link: `/account/returns/${returnData.id}`
    })

    revalidatePath('/account/orders')
    revalidatePath('/account/returns')

    return { success: true, returnId: returnData.id }

  } catch (error) {
    console.error('Request return error:', error)
    return { success: false, error: 'Failed to submit return request' }
  }
}

export async function getMyReturns() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, returns: [] }
    }

    const returns = await getUserReturns(user.id)
    return { success: true, returns }

  } catch (error) {
    console.error('Get returns error:', error)
    return { success: false, returns: [] }
  }
}

export async function getReturnDetails(returnId: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    const returnData = await getReturnById(returnId)

    if (!returnData) {
      return { success: false, error: 'Return not found' }
    }

    // Verify ownership or admin
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (returnData.user_id !== user.id && userData?.role !== 'admin') {
      return { success: false, error: 'Unauthorized' }
    }

    return { success: true, return: returnData }

  } catch (error) {
    console.error('Get return details error:', error)
    return { success: false, error: 'Failed to get return details' }
  }
}

export async function getOrdersForReturn() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, orders: [] }
    }

    const orders = await getReturnableOrders(user.id)
    return { success: true, orders }

  } catch (error) {
    console.error('Get returnable orders error:', error)
    return { success: false, orders: [] }
  }
}

// ==========================================
// ADMIN ACTIONS
// ==========================================

export async function getAllReturns(filters?: {
  status?: string
  limit?: number
  offset?: number
}) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, returns: [], count: 0 }
    }

    // Check if admin
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userData?.role !== 'admin' && userData?.role !== 'seller') {
      return { success: false, error: 'Unauthorized', returns: [], count: 0 }
    }

    const result = await getReturns(filters)
    return { success: true, ...result }

  } catch (error) {
    console.error('Get all returns error:', error)
    return { success: false, returns: [], count: 0 }
  }
}

export async function updateReturn(
  returnId: string,
  status: 'approved' | 'rejected' | 'refunded' | 'completed',
  options?: {
    adminNotes?: string
    refundAmount?: number
    refundMethod?: 'wallet' | 'original' | 'store_credit'
  }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    // Check if admin
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (userData?.role !== 'admin') {
      return { success: false, error: 'Unauthorized' }
    }

    await updateReturnStatusService(returnId, status, options)

    // Get return details for notification
    const returnData = await getReturnById(returnId)
    
    if (returnData) {
      // Notify customer
      await supabase.from('notifications').insert({
        user_id: returnData.user_id,
        notification_type: 'return',
        title: `Return ${status === 'approved' ? 'Approved' : status === 'rejected' ? 'Rejected' : 'Updated'}`,
        message: status === 'approved' 
          ? 'Your return request has been approved. Please ship the item back.'
          : status === 'rejected'
          ? `Your return request has been rejected. ${options?.adminNotes || ''}`
          : `Your return status has been updated to ${status}.`,
        link: `/account/returns/${returnId}`
      })
    }

    revalidatePath('/admin/returns')
    return { success: true }

  } catch (error) {
    console.error('Update return error:', error)
    return { success: false, error: 'Failed to update return' }
  }
}
