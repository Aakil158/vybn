"use server"

import { createClient } from '@/utils/supabase/server'

// ==========================================
// EMAIL/WHATSAPP NOTIFICATIONS
// ==========================================

interface NotificationParams {
  to: string
  templateName: string
  data: Record<string, any>
}

export async function sendEmail({ to, templateName, data }: NotificationParams) {
  // TODO: Integrate SendGrid or Resend
  console.log(`[EMAIL] Sending '${templateName}' to ${to}`, data)
  return { success: true }
}

export async function sendWhatsApp({ to, templateName, data }: NotificationParams) {
  // TODO: Integrate WhatsApp Business API
  console.log(`[WHATSAPP] Sending '${templateName}' to ${to}`, data)
  return { success: true }
}

export async function notifyOrderConfirmation(orderId: string, email: string) {
  await sendEmail({
    to: email,
    templateName: 'order_confirmation',
    data: { orderId }
  })
}

export async function notifyOrderStatusUpdate(orderId: string, email: string, newStatus: string) {
  await sendEmail({
    to: email,
    templateName: 'order_status_update',
    data: { orderId, newStatus }
  })
}

// ==========================================
// IN-APP NOTIFICATIONS
// ==========================================

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: string
  is_read: boolean
  reference_type?: string
  reference_id?: string
  created_at: string
}

export async function getUserNotifications(userId: string, options?: {
  unreadOnly?: boolean
  limit?: number
  offset?: number
}) {
  const supabase = await createClient()
  
  let query = supabase
    .from('notifications')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  
  if (options?.unreadOnly) {
    query = query.eq('is_read', false)
  }
  
  if (options?.limit) {
    query = query.limit(options.limit)
  }
  
  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 20) - 1)
  }
  
  const { data, error, count } = await query
  
  if (error) {
    console.error('Error fetching notifications:', error)
    return { data: [], count: 0, unreadCount: 0 }
  }
  
  // Get unread count
  const { count: unread } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false)
  
  return { data: data as Notification[], count: count || 0, unreadCount: unread || 0 }
}

export async function getUnreadCount(userId: string) {
  const supabase = await createClient()
  
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false)
  
  if (error) return 0
  return count || 0
}

export async function markAsRead(notificationId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
  
  if (error) throw error
  return true
}

export async function markAllAsRead(userId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false)
  
  if (error) throw error
  return true
}

export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: string,
  referenceType?: string,
  referenceId?: string
) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: userId,
      title,
      message,
      type,
      reference_type: referenceType,
      reference_id: referenceId,
      is_read: false
    })
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function createBulkNotifications(
  userIds: string[],
  title: string,
  message: string,
  type: string
) {
  const supabase = await createClient()
  
  const notifications = userIds.map(userId => ({
    user_id: userId,
    title,
    message,
    type,
    is_read: false
  }))
  
  const { error } = await supabase
    .from('notifications')
    .insert(notifications)
  
  if (error) throw error
  return true
}

export async function deleteNotification(notificationId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('id', notificationId)
  
  if (error) throw error
  return true
}

export async function clearAllNotifications(userId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('user_id', userId)
  
  if (error) throw error
  return true
}

// ==========================================
// NOTIFICATION TEMPLATES
// ==========================================

export function getOrderNotificationContent(status: string, orderNumber: string) {
  const templates: Record<string, { title: string; message: string }> = {
    confirmed: {
      title: 'Order Confirmed! 🎉',
      message: `Your order ${orderNumber} has been confirmed and is being processed.`
    },
    processing: {
      title: 'Order Processing',
      message: `We're preparing your order ${orderNumber} for shipment.`
    },
    shipped: {
      title: 'Order Shipped! 📦',
      message: `Your order ${orderNumber} is on its way! Track your delivery.`
    },
    delivered: {
      title: 'Order Delivered! ✓',
      message: `Your order ${orderNumber} has been delivered. Enjoy!`
    },
    cancelled: {
      title: 'Order Cancelled',
      message: `Your order ${orderNumber} has been cancelled. Refund will be processed if applicable.`
    }
  }
  
  return templates[status] || { title: 'Order Update', message: `Order ${orderNumber} has been updated.` }
}
