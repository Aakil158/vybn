"use client"

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Bell, CheckCheck, Trash2, Package, Gift, DollarSign, Star, RotateCcw, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { formatDistanceToNow } from 'date-fns'
import Link from 'next/link'

interface Notification {
  id: string
  title: string
  message: string
  notification_type: string
  is_read: boolean
  reference_type?: string
  reference_id?: string
  created_at: string
}

const typeIcons: Record<string, any> = {
  order_update: Package,
  order_confirmed: Package,
  order_shipped: Package,
  order_delivered: Package,
  referral_reward: Gift,
  refund: DollarSign,
  wallet: DollarSign,
  review: Star,
  return_request: RotateCcw,
  default: Bell
}

const typeColors: Record<string, string> = {
  order_update: 'bg-blue-100 text-blue-600',
  order_confirmed: 'bg-green-100 text-green-600',
  order_shipped: 'bg-purple-100 text-purple-600',
  order_delivered: 'bg-green-100 text-green-600',
  referral_reward: 'bg-yellow-100 text-yellow-600',
  refund: 'bg-green-100 text-green-600',
  wallet: 'bg-emerald-100 text-emerald-600',
  review: 'bg-orange-100 text-orange-600',
  return_request: 'bg-red-100 text-red-600',
  default: 'bg-gray-100 text-gray-600'
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const fetchNotifications = useCallback(async (uid: string) => {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false })
      .limit(50)
    
    setNotifications(data || [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login?redirect=/account/notifications')
        return
      }
      setUserId(user.id)
      fetchNotifications(user.id)
    }
    init()
  }, [supabase, router, fetchNotifications])

  async function markAsRead(id: string) {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
    
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, is_read: true } : n
    ))
  }

  async function markAllRead() {
    if (!userId) return
    
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false)
    
    setNotifications(notifications.map(n => ({ ...n, is_read: true })))
    toast.success('All notifications marked as read')
  }

  async function deleteNotification(id: string) {
    await supabase
      .from('notifications')
      .delete()
      .eq('id', id)
    
    setNotifications(notifications.filter(n => n.id !== id))
    toast.success('Notification deleted')
  }

  async function clearAll() {
    if (!userId || !confirm('Delete all notifications?')) return
    
    await supabase
      .from('notifications')
      .delete()
      .eq('user_id', userId)
    
    setNotifications([])
    toast.success('All notifications cleared')
  }

  function getIcon(type: string) {
    return typeIcons[type] || typeIcons.default
  }

  function getColor(type: string) {
    return typeColors[type] || typeColors.default
  }

  function getLink(notification: Notification) {
    if (!notification.reference_type) return null
    
    switch (notification.reference_type) {
      case 'order':
        return `/account?tab=orders`
      case 'return':
        return `/account?tab=orders`
      default:
        return null
    }
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  if (loading) {
    return (
      <div className="container px-4 py-12 max-w-2xl">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-secondary rounded w-48" />
          <div className="h-24 bg-secondary rounded" />
          <div className="h-24 bg-secondary rounded" />
          <div className="h-24 bg-secondary rounded" />
        </div>
      </div>
    )
  }

  return (
    <div className="container px-4 py-8 md:py-12 max-w-2xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-widest">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/account">
            <Button variant="outline" size="sm">← Back</Button>
          </Link>
        </div>
      </div>

      {/* Actions */}
      {notifications.length > 0 && (
        <div className="flex justify-end gap-2 mb-4">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              <CheckCheck className="h-4 w-4 mr-1" /> Mark all read
            </Button>
          )}
          <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={clearAll}>
            <Trash2 className="h-4 w-4 mr-1" /> Clear all
          </Button>
        </div>
      )}

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="font-medium mb-1">No notifications</h3>
            <p className="text-sm text-muted-foreground">
              We'll notify you when something important happens.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => {
            const Icon = getIcon(notification.notification_type)
            const link = getLink(notification)
            
            return (
              <Card 
                key={notification.id} 
                className={`transition-all ${!notification.is_read ? 'border-primary/50 bg-primary/5' : 'hover:bg-secondary/50'}`}
                onClick={() => !notification.is_read && markAsRead(notification.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${getColor(notification.notification_type)}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-medium flex items-center gap-2">
                            {notification.title}
                            {!notification.is_read && (
                              <span className="w-2 h-2 rounded-full bg-primary" />
                            )}
                          </h4>
                          <p className="text-sm text-muted-foreground mt-0.5">
                            {notification.message}
                          </p>
                        </div>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-7 w-7 p-0 text-muted-foreground"
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteNotification(notification.id)
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                        </span>
                        {link && (
                          <Link href={link} className="text-xs text-primary hover:underline">
                            View details →
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
