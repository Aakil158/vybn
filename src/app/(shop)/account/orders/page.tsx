import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { Package, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MouseEvent } from 'react'

export default async function OrderHistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?redirect=/account/orders')
  }

  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="container px-4 md:px-6 py-10 max-w-4xl">
      <h1 className="text-3xl font-black uppercase tracking-widest mb-8">My Orders</h1>

      <div className="space-y-4">
        {!orders || orders.length === 0 ? (
          <div className="text-center py-12 border rounded-md bg-secondary/10">
            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-medium">No orders yet</h3>
            <p className="text-muted-foreground mb-6">Start shopping to see your orders here.</p>
            <Link href="/products" className="text-primary font-bold hover:underline">
              Browse Products
            </Link>
          </div>
        ) : (
          orders.map((order) => (
             <Link 
              key={order.id} 
              href={`/account/orders/${order.id}`}
              className="block border rounded-lg p-5 hover:border-primary/50 transition-colors bg-card"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">Order #{order.id.slice(0, 8).toUpperCase()}</span>
                    <Badge variant={
                      order.status === 'paid' ? 'default' : 
                      order.status === 'delivered' ? 'outline' : 'secondary'
                    } className="uppercase text-[10px]">
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Placed on {format(new Date(order.created_at), 'MMMM d, yyyy')}
                  </p>
                </div>

                <div className="flex items-center justify-between md:gap-8">
                  {order.bluedart_awb && (
                    <Button variant="outline" size="sm" className="hidden md:flex" asChild onClick={(e: MouseEvent) => e.stopPropagation()}>
                      <Link href={`/track-order?order_number=${order.order_number || ''}&phone=${(order.shipping_address_snapshot as any)?.phone || ''}`}>
                        Track
                      </Link>
                    </Button>
                  )}
                  <span className="font-bold">₹{order.total_amount.toLocaleString('en-IN')}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
