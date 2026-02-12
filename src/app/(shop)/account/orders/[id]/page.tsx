import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { format } from 'date-fns'
import { ChevronLeft, MapPin, CreditCard, Package } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { PrintOrderButton } from '@/components/checkout/print-order-button'

interface OrderPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function OrderDetailPage({ params }: OrderPageProps) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { id } = await params

  const { data: order, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        *,
        product:products (
          id,
          product_media (url, alt_text, is_featured)
        )
      ),
      shipping_address:addresses!shipping_address_id (*)
    `)
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !order) {
    notFound()
  }

  return (
    <div className="container px-4 md:px-6 py-10 max-w-4xl">
      <div className="mb-8">
        <Link href="/account?tab=orders" className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-4">
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to Orders
        </Link>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black uppercase tracking-widest">Order #{order.id.slice(0, 8)}</h1>
            <p className="text-sm text-muted-foreground">
              Placed on {format(new Date(order.created_at), 'MMMM d, yyyy h:mm a')}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <PrintOrderButton orderId={order.id} />
            <Badge variant={
              order.status === 'paid' ? 'default' :
                order.status === 'delivered' ? 'outline' : 'secondary'
            } className="uppercase text-sm px-4 py-1">
              {order.status}
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Main Content: Items */}
        <div className="md:col-span-2 space-y-6">
          <div className="border rounded-lg bg-card overflow-hidden">
            <div className="px-6 py-4 border-b bg-secondary/5">
              <h3 className="font-bold uppercase tracking-wide text-sm flex items-center gap-2">
                <Package className="h-4 w-4" /> Order Items
              </h3>
            </div>
            <div className="divide-y">
              {order.order_items.map((item: any) => {
                // Find featured image or use first available
                const mediaItems = item.product?.product_media || []
                const image = mediaItems.find((m: any) => m.is_featured) || mediaItems[0]
                const imageUrl = image?.url

                return (
                  <div key={item.id} className="p-6 flex gap-4">
                    <div className="h-20 w-16 bg-secondary flex-shrink-0 relative overflow-hidden rounded-sm">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={item.product_name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-xs text-muted-foreground">IMG</div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold line-clamp-2">{item.product_name}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Qty: {item.quantity} × ₹{item.unit_price.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <p className="font-medium">
                          ₹{(item.unit_price * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Sidebar: Summary & Address */}
        <div className="space-y-6">
          {/* Shipping Address */}
          <div className="border rounded-lg bg-card p-6 space-y-4">
            <h3 className="font-bold uppercase tracking-wide text-sm flex items-center gap-2">
              <MapPin className="h-4 w-4" /> Shipping To
            </h3>
            <Separator />
            {order.shipping_address ? (
              <div className="text-sm text-muted-foreground leading-relaxed">
                <p className="font-medium text-foreground">{order.shipping_address.full_name}</p>
                <p>{order.shipping_address.address_line1}</p>
                {order.shipping_address.address_line2 && <p>{order.shipping_address.address_line2}</p>}
                <p>{order.shipping_address.city}, {order.shipping_address.state}</p>
                <p>{order.shipping_address.postal_code}</p>
                <p>{order.shipping_address.country}</p>
                <p className="mt-2">Phone: {order.shipping_address.phone}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Address not available</p>
            )}
          </div>

          {/* Tracking Info */}
          {(order.bluedart_awb || order.bluedart_tracking_number) && (
            <div className="mt-4 flex flex-col gap-2 rounded-lg border bg-muted/40 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Tracking Number</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm">{order.bluedart_awb || order.bluedart_tracking_number}</span>
                  {order.bluedart_tracking_data?.status && (
                    <Badge variant="outline" className="text-xs">{order.bluedart_tracking_data.status}</Badge>
                  )}
                </div>
              </div>
              {order.bluedart_awb && (
                <Button variant="outline" size="sm" className="w-full sm:w-auto" asChild>
                  <Link
                    href={`/track-order?order_number=${order.order_number}&phone=${order.shipping_address?.phone}`}
                    target="_blank"
                  >
                    Track Shipment
                  </Link>
                </Button>
              )}
            </div>
          )}

          {/* Order Summary */}
          <div className="border rounded-lg bg-card p-6 space-y-4">
            <h3 className="font-bold uppercase tracking-wide text-sm flex items-center gap-2">
              <CreditCard className="h-4 w-4" /> Payment Info
            </h3>
            <Separator />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>₹{order.total_amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>₹{order.total_amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="text-xs text-muted-foreground pt-2">
              <p>Payment via Razorpay</p>
              <p className="truncate">Ref: {order.razorpay_payment_id}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
