import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { getTracking } from '@/lib/bluedart'

// Public BlueDart tracking endpoint - no auth required
export async function POST(request: NextRequest) {
  try {
    const { orderNumber, phone } = await request.json()
    const cleanOrderNumber = orderNumber?.trim()

    console.log('[Track API] Request:', { cleanOrderNumber, phone })

    // Check for authenticated user (standard client)
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    console.log('[Track API] User:', user?.id)

    // Use Admin Client to fetch order (Bypass RLS for guest tracking)
    const supabaseAdmin = await createAdminClient()
    
    // Check if key exists (don't log the key)
    console.log('[Track API] Has Admin Key:', !!process.env.SUPABASE_SERVICE_ROLE_KEY)

    // Find order by number
    // First try direct lookup
    let { data: order, error } = await supabaseAdmin
      .from('orders')
      .select('id, user_id, order_number, bluedart_awb, bluedart_tracking_data, order_status, customer_phone, total_amount, created_at, estimated_delivery_date, shipping_method, shipping_address_snapshot, items:order_items(id, product_name, quantity)')
      .eq('order_number', cleanOrderNumber)
      .maybeSingle()

    // If direct lookup fails (despite identical strings), try JS-side fallback
    if (!order && !error) {
       console.log('[Track API] Direct lookup failed. Trying JS fallback...')
       const { data: recentOrders } = await supabaseAdmin
         .from('orders')
         .select('id, user_id, order_number, bluedart_awb, bluedart_tracking_data, order_status, customer_phone, total_amount, created_at, estimated_delivery_date, shipping_method, shipping_address_snapshot, items:order_items(id, product_name, quantity)')
         .order('created_at', { ascending: false })
         .limit(50)
       
       if (recentOrders) {
         order = recentOrders.find(o => o.order_number === cleanOrderNumber) || null
       }
    }

    if (error) {
      console.error('[Track API] Order lookup error:', error)
    }

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found. Please check your order number.' },
        { status: 404 }
      )
    }

    // Auth Bypass: If user is logged in and owns the order, skip phone check
    const isOwner = user && order.user_id === user.id

    if (!isOwner) {
      if (!phone) {
        return NextResponse.json(
          { error: 'Phone number is required for verification.' },
          { status: 400 }
        )
      }

      // Verify phone number (last 10 digits match)
      const cleanInputPhone = phone.replace(/\D/g, '').slice(-10)
      const cleanOrderPhone = (order.customer_phone || '').replace(/\D/g, '').slice(-10)

      if (cleanInputPhone !== cleanOrderPhone) {
        return NextResponse.json(
          { error: 'Phone number does not match this order.' },
          { status: 404 }
        )
      }
    }

    // Fetch order status history for timeline
    const { data: statusHistory } = await supabaseAdmin
      .from('order_status_history')
      .select('id, status, notes, created_at')
      .eq('order_id', order.id)
      .order('created_at', { ascending: false })

    // Filter status history: only show customer-friendly statuses, hide internal notes
    const customerStatusHistory = (statusHistory || [])
      .filter(h => {
        // Show only order status transitions, hide BlueDart-internal notes
        const status = h.status?.toLowerCase()
        return ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded'].includes(status)
      })
      .map(h => ({
        id: h.id,
        status: h.status,
        // Only show generic notes, hide internal details like AWB numbers
        notes: h.notes && !h.notes.includes('AWB') && !h.notes.includes('Pickup') && !h.notes.includes('Token') 
          ? h.notes 
          : getCustomerFriendlyNote(h.status),
        created_at: h.created_at,
      }))

    // Fetch BlueDart tracking if AWB exists
    let trackingData = order.bluedart_tracking_data
    let bluedartTimeline: any[] = []

    if (order.bluedart_awb) {
      if (!trackingData) {
        try {
          trackingData = await getTracking(order.bluedart_awb)
          // Cache the tracking data
          await supabaseAdmin
            .from('orders')
            .update({ bluedart_tracking_data: trackingData })
            .eq('id', order.id)
        } catch (trackError) {
          console.error('[BlueDart Track API] Tracking fetch error:', trackError)
        }
      }

      // Extract customer-friendly timeline from BlueDart
      if (trackingData?.timeline) {
        bluedartTimeline = trackingData.timeline.map((scan: any) => ({
          description: scan.scan,
          date: scan.date,
          time: scan.time,
          location: scan.location,
          type: scan.type,
        }))
      }
    }

    // Build shipping destination (city only, for privacy)
    const shippingSnapshot = order.shipping_address_snapshot as any
    const deliveryCity = shippingSnapshot?.city || ''
    const deliveryState = shippingSnapshot?.state || ''

    return NextResponse.json({
      order_number: order.order_number,
      order_status: order.order_status,
      created_at: order.created_at,
      total_amount: order.total_amount,
      items_count: order.items?.length || 0,
      items: (order.items || []).map((item: any) => ({
        name: item.product_name,
        quantity: item.quantity,
      })),
      shipping_method: order.shipping_method || 'Manual',
      expected_delivery: trackingData?.expected_delivery || order.estimated_delivery_date || '',
      delivery_city: deliveryCity,
      delivery_state: deliveryState,
      // Status history (customer-friendly)
      status_history: customerStatusHistory,
      // BlueDart tracking info (only if shipped via BlueDart)
      has_tracking: !!order.bluedart_awb,
      tracking_status: trackingData?.status || '',
      tracking_url: order.bluedart_awb 
        ? `https://www.bluedart.com/web/guest/trackdartresult?trackFor=0&trackNo=${order.bluedart_awb}` 
        : '',
      received_by: trackingData?.received_by || '',
      courier_timeline: bluedartTimeline,
    })
  } catch (error) {
    console.error('[BlueDart Track API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to track order' },
      { status: 500 }
    )
  }
}

// Helper: generate customer-friendly notes for status changes
function getCustomerFriendlyNote(status: string): string {
  switch (status?.toLowerCase()) {
    case 'pending': return 'Your order has been placed'
    case 'confirmed': return 'Your order has been confirmed'
    case 'processing': return 'Your order is being prepared'
    case 'shipped': return 'Your order has been shipped'
    case 'delivered': return 'Your order has been delivered'
    case 'cancelled': return 'Your order has been cancelled'
    case 'returned': return 'Your return has been processed'
    case 'refunded': return 'Your refund has been processed'
    default: return ''
  }
}
