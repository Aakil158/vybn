"use server"

import { createClient } from '@/utils/supabase/server'

export interface Return {
  id: string
  return_number: string
  order_id: string
  user_id: string
  reason: string
  status: 'pending' | 'approved' | 'rejected' | 'refunded' | 'completed'
  refund_amount?: number
  refund_method?: 'wallet' | 'original' | 'store_credit'
  admin_notes?: string
  created_at: string
  updated_at: string
  order?: {
    order_number: string
    total_amount: number
  }
  user?: {
    full_name: string
    email: string
  }
  items?: ReturnItem[]
}

export interface ReturnItem {
  id: string
  return_id: string
  order_item_id: string
  product_id: string
  variant_id?: string
  quantity: number
  reason?: string
  condition?: string
  images?: string[]
  order_item?: {
    unit_price: number
    quantity?: number
    product?: {
      name: string
      sku: string
      selling_price?: number
    }
  }
}

// ==========================================
// RETURNS
// ==========================================

export async function getReturns(options?: {
  status?: string
  userId?: string
  limit?: number
  offset?: number
}) {
  const supabase = await createClient()
  
  let query = supabase
    .from('returns')
    .select(`
      *,
      order:orders(order_number, total_amount),
      user:users(full_name, email),
      items:return_items(
        *,
        order_item:order_items(
          unit_price,
          product:products(name, sku)
        )
      )
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
  
  if (options?.status) {
    query = query.eq('status', options.status)
  }
  
  if (options?.userId) {
    query = query.eq('user_id', options.userId)
  }
  
  if (options?.limit) {
    query = query.limit(options.limit)
  }
  
  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 20) - 1)
  }
  
  const { data, error, count } = await query
  
  if (error) {
    console.error('Error fetching returns:', error)
    return { data: [], count: 0 }
  }
  
  return { data: data as Return[], count: count || 0 }
}

export async function getReturnById(id: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('returns')
    .select(`
      *,
      order:orders(order_number, total_amount, shipping_address),
      user:users(full_name, email, phone),
      items:return_items(
        *,
        order_item:order_items(
          unit_price,
          quantity,
          product:products(name, sku, selling_price)
        )
      )
    `)
    .eq('id', id)
    .single()
  
  if (error) return null
  return data
}

export async function createReturn(
  orderId: string,
  userId: string,
  reason: string,
  items: { orderItemId: string; productId: string; variantId?: string; quantity: number; reason?: string; condition?: string; images?: string[] }[]
) {
  const supabase = await createClient()
  
  // Create return
  const { data: returnRecord, error } = await supabase
    .from('returns')
    .insert({
      order_id: orderId,
      user_id: userId,
      reason,
      status: 'pending'
    })
    .select()
    .single()
  
  if (error) throw error
  
  // Create return items
  const itemRecords = items.map(item => ({
    return_id: returnRecord.id,
    order_item_id: item.orderItemId,
    product_id: item.productId,
    variant_id: item.variantId,
    quantity: item.quantity,
    reason: item.reason,
    condition: item.condition,
    images: item.images
  }))
  
  const { error: itemsError } = await supabase
    .from('return_items')
    .insert(itemRecords)
  
  if (itemsError) throw itemsError
  
  // Create notification for admin
  await supabase.from('notifications').insert({
    user_id: userId, // This would be an admin user in production
    title: 'New Return Request',
    message: `Return request ${returnRecord.return_number} has been submitted`,
    notification_type: 'return_request',
    reference_type: 'return',
    reference_id: returnRecord.id
  })
  
  return returnRecord
}

export async function updateReturnStatus(
  returnId: string,
  status: 'approved' | 'rejected' | 'refunded' | 'completed',
  options?: {
    adminNotes?: string
    refundAmount?: number
    refundMethod?: 'wallet' | 'original' | 'store_credit'
  }
) {
  const supabase = await createClient()
  
  const updateData: any = { status }
  
  if (options?.adminNotes) {
    updateData.admin_notes = options.adminNotes
  }
  
  if (options?.refundAmount) {
    updateData.refund_amount = options.refundAmount
  }
  
  if (options?.refundMethod) {
    updateData.refund_method = options.refundMethod
  }
  
  const { error } = await supabase
    .from('returns')
    .update(updateData)
    .eq('id', returnId)
  
  if (error) throw error
  
  // If refunded, process refund
  if (status === 'refunded' && options?.refundAmount && options?.refundMethod === 'wallet') {
    // Get return details
    const { data: returnData } = await supabase
      .from('returns')
      .select('user_id, return_number')
      .eq('id', returnId)
      .single()
    
    if (returnData) {
      // Credit wallet
      await supabase.from('wallet_transactions').insert({
        user_id: returnData.user_id,
        type: 'credit',
        amount: options.refundAmount,
        description: `Refund for return ${returnData.return_number}`,
        reference_type: 'return',
        reference_id: returnId
      })
      
      // Update user wallet balance
      const { data: user } = await supabase
        .from('users')
        .select('wallet_balance')
        .eq('id', returnData.user_id)
        .single()
      
      if (user) {
        await supabase
          .from('users')
          .update({ wallet_balance: (user.wallet_balance || 0) + options.refundAmount })
          .eq('id', returnData.user_id)
      }
      
      // Notify customer
      await supabase.from('notifications').insert({
        user_id: returnData.user_id,
        title: 'Refund Processed',
        message: `₹${options.refundAmount} has been credited to your wallet for return ${returnData.return_number}`,
        notification_type: 'refund',
        reference_type: 'return',
        reference_id: returnId
      })
    }
  }
  
  return true
}

// ==========================================
// CUSTOMER RETURN HELPERS
// ==========================================

export async function getReturnableOrders(userId: string) {
  const supabase = await createClient()
  
  // Get delivered orders within return window (e.g., 7 days)
  const returnWindowDays = 7
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - returnWindowDays)
  
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id, order_number, created_at, delivered_at,
      order_items(
        id, product_id, variant_id, product_name, quantity, unit_price
      )
    `)
    .eq('user_id', userId)
    .eq('order_status', 'delivered')
    .gte('delivered_at', cutoffDate.toISOString())
    .order('delivered_at', { ascending: false })
  
  if (error) return []
  return data || []
}

export async function getUserReturns(userId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('returns')
    .select(`
      *,
      order:orders(order_number),
      items:return_items(
        quantity,
        order_item:order_items(
          product:products(name)
        )
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  
  if (error) return []
  return data || []
}
