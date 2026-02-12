import { createClient } from '@/utils/supabase/server';
import { getTracking } from '@/lib/bluedart';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // Optional: Authorization for cron job
  // const authHeader = request.headers.get('authorization');
  // if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
  //   return new Response('Unauthorized', { status: 401 });
  // }

  const supabase = await createClient();

  // Fetch orders that have BlueDart AWB and are not in terminal states
  const { data: orders, error } = await supabase
    .from('orders')
    .select('id, bluedart_awb, bluedart_tracking_data, order_status')
    .eq('shipping_method', 'BlueDart')
    .not('order_status', 'in', '("delivered","cancelled","returned","refunded")')
    .not('bluedart_awb', 'is', null);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const results = [];

  for (const order of orders || []) {
    if (!order.bluedart_awb) continue;

    try {
      const tracking = await getTracking(order.bluedart_awb);
      
      // Map BlueDart status to our order status
      let newOrderStatus: string | null = null;
      const statusUpper = tracking.status.toUpperCase();
      
      if (statusUpper.includes('DELIVERED')) {
        newOrderStatus = 'delivered';
      } else if (statusUpper.includes('RETURNED') || statusUpper.includes('RTO')) {
        newOrderStatus = 'returned';
      } else if (statusUpper.includes('OUT FOR DELIVERY') || statusUpper.includes('IN TRANSIT')) {
        // Keep as shipped if already shipped
        if (order.order_status !== 'shipped') {
          newOrderStatus = 'shipped';
        }
      }

      const updateData: Record<string, any> = {
        bluedart_tracking_data: tracking,
        updated_at: new Date().toISOString(),
      };

      // Update estimated delivery from tracking if available
      if (tracking.expected_delivery) {
        updateData.estimated_delivery_date = tracking.expected_delivery;
      }

      if (newOrderStatus && newOrderStatus !== order.order_status) {
        updateData.order_status = newOrderStatus;
      }

      const { error: updateError } = await supabase
        .from('orders')
        .update(updateData)
        .eq('id', order.id);

      // Add status history entry if status changed
      if (!updateError && newOrderStatus && newOrderStatus !== order.order_status) {
        await supabase.from('order_status_history').insert({
          order_id: order.id,
          status: newOrderStatus,
          notes: `Auto-updated by BlueDart tracking: ${tracking.status}`,
          changed_by: 'system',
        });
      }

      results.push({
        id: order.id,
        awb: order.bluedart_awb,
        status: tracking.status,
        orderStatus: newOrderStatus || order.order_status,
        updated: !updateError,
      });

    } catch (e: any) {
      console.error(`[BlueDart Cron] Failed to track order ${order.id}:`, e);
      results.push({ id: order.id, error: e.message });
    }
  }

  console.log(`[BlueDart Cron] Processed ${results.length} orders`);
  return NextResponse.json({ processed: results.length, results });
}
