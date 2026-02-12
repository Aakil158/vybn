import { getOrderById } from './orders'

/**
 * WhatsApp Notification Service
 * 
 * Sends transactional messages via WhatsApp Business API
 * For demo purposes, this uses console logging. 
 * In production, integrate with WhatsApp Business Cloud API or a provider like Twilio/Gupshup
 */

const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL || ''
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || ''
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || ''

interface WhatsAppMessage {
  to: string // Phone number with country code (e.g., 919876543210)
  template: string
  language?: string
  components?: any[]
}

interface WhatsAppResponse {
  success: boolean
  messageId?: string
  error?: string
}

/**
 * Send a template message via WhatsApp Business API
 */
export async function sendWhatsAppMessage(message: WhatsAppMessage): Promise<WhatsAppResponse> {
  // Demo mode - log instead of sending
  if (!WHATSAPP_API_URL || !WHATSAPP_ACCESS_TOKEN) {
    console.log('[WhatsApp Demo] Would send:', {
      to: message.to,
      template: message.template,
      components: message.components
    })
    return { success: true, messageId: `demo_${Date.now()}` }
  }

  try {
    const response = await fetch(
      `${WHATSAPP_API_URL}/${WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: message.to,
          type: 'template',
          template: {
            name: message.template,
            language: { code: message.language || 'en' },
            components: message.components || []
          }
        })
      }
    )

    const data = await response.json()
    
    if (response.ok) {
      return { success: true, messageId: data.messages?.[0]?.id }
    } else {
      return { success: false, error: data.error?.message || 'Failed to send' }
    }
  } catch (error) {
    console.error('WhatsApp API error:', error)
    return { success: false, error: 'Network error' }
  }
}

/**
 * Send order confirmation message
 */
export async function sendOrderConfirmationWhatsApp(
  orderId: string
): Promise<WhatsAppResponse> {
  try {
    const order = await getOrderById(orderId)
    if (!order || !order.customer_phone) {
      return { success: false, error: 'Order or phone number not found' }
    }

    const itemCount = order.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0

    return sendWhatsAppMessage({
      to: order.customer_phone.replace(/[^0-9]/g, ''),
      template: 'order_confirmation',
      components: [
        {
          type: 'body',
          parameters: [
            { type: 'text', text: order.order_number },
            { type: 'text', text: itemCount.toString() },
            { type: 'text', text: `₹${order.total_amount?.toLocaleString('en-IN')}` }
          ]
        }
      ]
    })
  } catch (error) {
    console.error('WhatsApp Order Confirmation Error:', error)
    return { success: false, error: 'Failed to process order for WhatsApp' }
  }
}

/**
 * Send shipping update message
 */
export async function sendShippingUpdate(
  phone: string,
  orderNumber: string,
  trackingNumber: string,
  courierName: string,
  trackingUrl?: string
): Promise<WhatsAppResponse> {
  return sendWhatsAppMessage({
    to: phone.replace(/[^0-9]/g, ''),
    template: 'shipping_update',
    components: [
      {
        type: 'body',
        parameters: [
          { type: 'text', text: orderNumber },
          { type: 'text', text: courierName },
          { type: 'text', text: trackingNumber },
          { type: 'text', text: trackingUrl || 'Check courier website' }
        ]
      }
    ]
  })
}

/**
 * Send delivery confirmation message
 */
export async function sendDeliveryConfirmation(
  phone: string,
  orderNumber: string
): Promise<WhatsAppResponse> {
  return sendWhatsAppMessage({
    to: phone.replace(/[^0-9]/g, ''),
    template: 'delivery_confirmation',
    components: [
      {
        type: 'body',
        parameters: [
          { type: 'text', text: orderNumber }
        ]
      }
    ]
  })
}

/**
 * Send abandoned cart reminder (requires opt-in)
 */
export async function sendCartReminder(
  phone: string,
  itemCount: number,
  cartUrl: string
): Promise<WhatsAppResponse> {
  return sendWhatsAppMessage({
    to: phone.replace(/[^0-9]/g, ''),
    template: 'cart_reminder',
    components: [
      {
        type: 'body',
        parameters: [
          { type: 'text', text: itemCount.toString() }
        ]
      },
      {
        type: 'button',
        sub_type: 'url',
        index: 0,
        parameters: [
          { type: 'text', text: cartUrl }
        ]
      }
    ]
  })
}
