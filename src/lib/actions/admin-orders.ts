"use server"

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import {
  generateAWB,
  registerPickup,
  cancelWaybill,
  cancelPickup,
  getTracking,
  getTransitTime,
  storeLabelPdf,
} from '@/lib/bluedart'

// Helper: add a status history entry
async function addStatusHistoryEntry(
  orderId: string,
  status: string,
  notes?: string,
  changedBy?: string
) {
  const supabase = await createClient()
  await supabase.from('order_status_history').insert({
    order_id: orderId,
    status,
    notes,
    changed_by: changedBy,
  })
}

export async function updateOrderStatus(orderId: string, newStatus: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('orders')
    .update({ order_status: newStatus })
    .eq('id', orderId)

  if (error) {
    throw new Error('Failed to update status')
  }

  // Log to status history
  await addStatusHistoryEntry(orderId, newStatus, `Status updated to ${newStatus}`)

  revalidatePath(`/admin/orders/${orderId}`)
  revalidatePath('/admin/orders')
}

export async function generateOrderAWB(orderId: string) {
  console.log(`[AWB Generation] Starting for Order ID: ${orderId}`);
  const supabase = await createClient()
  
  // Fetch order with items and fallback address
  const { data: order, error } = await supabase
    .from('orders')
    .select('*, items:order_items(*), shipping_address:shipping_address_id(*)')
    .eq('id', orderId)
    .single()
    
  if (error || !order) {
    console.error(`[AWB Generation] Order not found for ID: ${orderId}`, error);
    throw new Error('Order not found');
  }

  console.log(`[AWB Generation] Order data fetched:`, JSON.stringify(order, null, 2));

  try {
    console.log(`[AWB Generation] Calling BlueDart API...`);
    const result = await generateAWB(order);
    console.log(`[AWB Generation] BlueDart API Result:`, JSON.stringify(result, null, 2));

    // Store label PDF to Supabase storage if available
    let labelUrl: string | null = null;
    if (result.labelPdf) {
      labelUrl = await storeLabelPdf(result.awb, result.labelPdf);
    }
    
    // Update order with AWB and Label
    const updateData: Record<string, any> = {
      bluedart_awb: result.awb,
      bluedart_label_pdf_url: labelUrl,
      shipping_method: 'BlueDart',
    };

    // Fetch transit time (expected delivery date)
    try {
      const resolvedAddress = order.shipping_address_snapshot || order.shipping_address;
      const storeSettings = await getStoreSettings();
      const customerPincode = (resolvedAddress?.pincode || '').substring(0, 6);
      const storePincode = storeSettings.pincode;
      const isCOD = order.payment_method === 'cod';

      if (customerPincode && storePincode) {
        const edd = await getTransitTime(
          storePincode,
          customerPincode,
          'A',
          isCOD ? 'C' : 'P'
        );
        if (edd) {
          updateData.estimated_delivery_date = edd;
        }
      }
    } catch (eddError) {
      console.error('[AWB Generation] Transit time fetch failed (non-fatal):', eddError);
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update(updateData)
      .eq('id', orderId);

    if (updateError) {
      console.error(`[AWB Generation] Database update failed:`, updateError);
      throw updateError;
    }
    
    // Log AWB generation to status history
    await addStatusHistoryEntry(
      orderId,
      order.order_status || 'processing',
      `AWB generated: ${result.awb}${updateData.estimated_delivery_date ? ` | Expected delivery: ${updateData.estimated_delivery_date}` : ''}`
    );

    console.log(`[AWB Generation] Successfully updated order with AWB: ${result.awb}`);
    revalidatePath(`/admin/orders/${orderId}`);
    return { success: true, awb: result.awb };
  } catch (e: any) {
    console.error(`[AWB Generation] Error:`, e);
    return { success: false, error: e.message };
  }
}

// Helper to get store settings for transit time
async function getStoreSettings() {
  const supabase = await createClient();
  const { data: settings } = await supabase
    .from('settings')
    .select('key, value')
    .in('key', ['store_address']);

  const settingsMap = settings?.reduce((acc, s) => {
    acc[s.key] = s.value;
    return acc;
  }, {} as Record<string, any>) || {};

  const address = settingsMap.store_address || {};
  return {
    pincode: (address.pincode || '110001').substring(0, 6),
  };
}

export async function registerOrderPickup(orderId: string) {
    const supabase = await createClient();
    const { data: order, error } = await supabase
        .from('orders')
        .select('*, items:order_items(*), shipping_address:shipping_address_id(*)')
        .eq('id', orderId)
        .single();
    if (error || !order) throw new Error('Order not found');

    if (!order.bluedart_awb) throw new Error('Generate AWB first');

    try {
        const token = await registerPickup(order, order.bluedart_awb);
        
        // Note: pickup token stored in tracking_data since no dedicated column
        const trackingUpdate = {
          ...(order.bluedart_tracking_data || {}),
          pickup_token: token,
        };

        const { error: updateError } = await supabase
            .from('orders')
            .update({ bluedart_tracking_data: trackingUpdate })
            .eq('id', orderId);

        if (updateError) {
          console.error('[registerOrderPickup] DB update failed:', updateError);
          throw new Error('Pickup registered but failed to save token');
        }

        // Log pickup to status history
        await addStatusHistoryEntry(
          orderId,
          order.order_status || 'processing',
          `Pickup registered for AWB: ${order.bluedart_awb} | Token: ${token}`
        );

        revalidatePath(`/admin/orders/${orderId}`);
        return { success: true, token };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function cancelOrderAWB(orderId: string) {
    const supabase = await createClient();
    const { data: order } = await supabase
      .from('orders')
      .select('bluedart_awb, bluedart_label_pdf_url, estimated_delivery_date, bluedart_awb_history, order_status')
      .eq('id', orderId)
      .single();
    
    if (!order?.bluedart_awb) {
      // AWB already cleared from DB – just revalidate so UI catches up
      revalidatePath(`/admin/orders/${orderId}`);
      revalidatePath('/admin/orders');
      return { success: true, alreadyCancelled: true };
    }

    // Try to cancel on BlueDart – but always clean up DB regardless
    let bluedartError: string | null = null;
    try {
        await cancelWaybill(order.bluedart_awb);
    } catch (e: any) {
        // BlueDart might say "already cancelled" – that's fine, we still clean up our DB
        console.warn(`[cancelOrderAWB] BlueDart API error (proceeding with DB cleanup):`, e.message);
        bluedartError = e.message;
    }

    // Always preserve history and clear AWB fields
    const historyEntry = {
      awb: order.bluedart_awb,
      label_url: order.bluedart_label_pdf_url || null,
      estimated_delivery_date: order.estimated_delivery_date || null,
      cancelled_at: new Date().toISOString(),
    };

    const existingHistory = Array.isArray(order.bluedart_awb_history)
      ? order.bluedart_awb_history
      : [];

    const { error: updateError } = await supabase
        .from('orders')
        .update({ 
            bluedart_awb: null,
            bluedart_label_pdf_url: null,
            estimated_delivery_date: null,
            bluedart_tracking_data: null,
            bluedart_awb_history: [...existingHistory, historyEntry],
        })
        .eq('id', orderId);

    if (updateError) {
      console.error('[cancelOrderAWB] DB update FAILED:', updateError);
      return { success: false, error: 'Failed to update database: ' + updateError.message };
    }

    console.log('[cancelOrderAWB] DB update successful - AWB cleared and history saved');

    // Log cancellation to status history
    await addStatusHistoryEntry(
      orderId,
      order.order_status || 'processing',
      `AWB cancelled: ${order.bluedart_awb}`
    );

    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath('/admin/orders');
    return { success: true, bluedartWarning: bluedartError };
}

export async function cancelOrderPickup(orderId: string) {
    const supabase = await createClient();
    const { data: order } = await supabase
      .from('orders')
      .select('bluedart_tracking_data, bluedart_awb, order_status')
      .eq('id', orderId)
      .single();
    
    const pickupToken = order?.bluedart_tracking_data?.pickup_token;
    if (!pickupToken) return { success: false, error: 'No pickup to cancel' };

    try {
        await cancelPickup(pickupToken);
        
        // Clear pickup token from tracking data
        const updatedTrackingData = { ...(order.bluedart_tracking_data || {}) };
        delete updatedTrackingData.pickup_token;
        
        await supabase
            .from('orders')
            .update({ bluedart_tracking_data: updatedTrackingData })
            .eq('id', orderId);

        // Log pickup cancellation
        await addStatusHistoryEntry(
          orderId,
          order.order_status || 'processing',
          `Pickup cancelled for AWB: ${order.bluedart_awb}`
        );

        revalidatePath(`/admin/orders/${orderId}`);
        return { success: true };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}

export async function syncOrderTracking(orderId: string) {
    const supabase = await createClient();
    const { data: order } = await supabase
      .from('orders')
      .select('bluedart_awb, order_status, shipping_method')
      .eq('id', orderId)
      .single();
    
    if (!order?.bluedart_awb) throw new Error('No AWB');

    try {
        const trackingData = await getTracking(order.bluedart_awb);
        
        const updateData: Record<string, any> = {
          bluedart_tracking_data: trackingData,
        };

        // Update estimated delivery date if available from tracking
        if (trackingData.expected_delivery) {
          updateData.estimated_delivery_date = trackingData.expected_delivery;
        }

        // Auto-update order status based on BlueDart tracking (only if BlueDart shipping)
        if (order.shipping_method === 'BlueDart' && trackingData.status_type) {
          let newStatus: string | null = null;
          
          switch (trackingData.status_type) {
            case 'PU': // Pickup
            case 'IT': // In Transit
            case 'OD': // Out for Delivery
              if (!['shipped', 'delivered'].includes(order.order_status)) {
                newStatus = 'shipped';
              }
              break;
            case 'DL': // Delivered
              if (order.order_status !== 'delivered') {
                newStatus = 'delivered';
              }
              break;
          }

          if (newStatus) {
            updateData.order_status = newStatus;
            // Log auto-status change
            await addStatusHistoryEntry(
              orderId,
              newStatus,
              `Auto-updated from BlueDart tracking: ${trackingData.status || trackingData.status_type}`
            );
          }
        }

        await supabase
            .from('orders')
            .update(updateData)
            .eq('id', orderId);

        revalidatePath(`/admin/orders/${orderId}`);
        revalidatePath('/admin/orders');
        return { success: true, tracking: trackingData };
    } catch (e: any) {
        return { success: false, error: e.message };
    }
}
