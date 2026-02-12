'use client'

import { useState } from 'react'
import { Package, Truck, CheckCircle, Clock, MapPin, ArrowLeft, Loader2, ExternalLink, ShoppingBag, Calendar, CircleCheck, CircleDashed } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, Suspense } from 'react'

interface StatusHistoryEntry {
  id: string
  status: string
  notes: string
  created_at: string
}

interface CourierScan {
  description: string
  date: string
  time: string
  location: string
  type: string
}

interface OrderItem {
  name: string
  quantity: number
}

interface TrackingResult {
  order_number: string
  order_status: string
  created_at: string
  total_amount: number
  items_count: number
  items: OrderItem[]
  shipping_method: string
  expected_delivery: string
  delivery_city: string
  delivery_state: string
  status_history: StatusHistoryEntry[]
  has_tracking: boolean
  tracking_status: string
  tracking_url: string
  received_by: string
  courier_timeline: CourierScan[]
}

const STATUS_STEPS = [
  { key: 'pending', label: 'Placed', icon: ShoppingBag },
  { key: 'confirmed', label: 'Confirmed', icon: CircleCheck },
  { key: 'processing', label: 'Processing', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle },
]

function getStatusIndex(status: string): number {
  const idx = STATUS_STEPS.findIndex(s => s.key === status)
  return idx >= 0 ? idx : 0
}

function TrackingContent() {
  const searchParams = useSearchParams()
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order_number') || '')
  const [phone, setPhone] = useState(searchParams.get('phone') || '')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TrackingResult | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const orderNo = searchParams.get('order_number')
    const ph = searchParams.get('phone')
    if (orderNo) {
      setOrderNumber(orderNo)
      if (ph) setPhone(ph)
      handleTrack({ preventDefault: () => {} } as React.FormEvent, orderNo, ph || '')
    }
  }, [searchParams])

  const handleTrack = async (e: React.FormEvent, overrideOrderNo?: string, overridePhone?: string) => {
    e.preventDefault()
    
    const orderNoToUse = overrideOrderNo || orderNumber
    const phoneToUse = overridePhone || phone

    if (!orderNoToUse) {
      setError('Please enter order number')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch('/api/orders/track/bluedart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: orderNoToUse, phone: phoneToUse }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.error === 'Phone number is required for verification.') {
           setError('Please enter your phone number to verify purchase.')
        } else {
           throw new Error(data.error || 'Order not found')
        }
        return
      }

      setResult(data)
    } catch (err: any) {
      setError(err.message || 'Failed to track order. Please check your details.')
    } finally {
      setLoading(false)
    }
  }

  const isCancelledOrReturned = result && ['cancelled', 'returned', 'refunded'].includes(result.order_status)
  const currentStepIndex = result ? getStatusIndex(result.order_status) : 0

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl min-h-screen">
      <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      <div className="text-center mb-8">
        <Truck className="h-12 w-12 mx-auto mb-4" />
        <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-wide">Track Your Order</h1>
        <p className="text-muted-foreground mt-2">
          Enter your order number and phone number to check your order status.
        </p>
      </div>

      {!result && (
        <form onSubmit={handleTrack} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="orderNumber">Order Number</Label>
            <Input
              id="orderNumber"
              placeholder="e.g., ORD-2026-00001"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Enter the phone number used for order"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full gap-2" size="lg" disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Package className="h-4 w-4" />
            )}
            Track Order
          </Button>
        </form>
      )}

      {error && (
        <div className="mt-8 p-4 bg-destructive/10 text-destructive rounded-lg text-center">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-4 space-y-6">
          {/* Order Header */}
          <div className="border rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono font-semibold text-lg">{result.order_number}</p>
                <p className="text-sm text-muted-foreground">
                  Placed on {new Date(result.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'long', year: 'numeric'
                  })}
                </p>
              </div>
              <Badge 
                variant={result.order_status === 'delivered' ? 'default' : result.order_status === 'cancelled' ? 'destructive' : 'secondary'}
                className="px-3 py-1.5 text-sm font-medium capitalize"
              >
                {result.order_status}
              </Badge>
            </div>

            <Separator />

            {/* Order Progress Bar */}
            {!isCancelledOrReturned && (
              <div className="py-4">
                <div className="flex items-center justify-between relative">
                  {/* Progress line */}
                  <div className="absolute top-5 left-5 right-5 h-0.5 bg-muted" />
                  <div 
                    className="absolute top-5 left-5 h-0.5 bg-primary transition-all duration-500"
                    style={{ width: `${(currentStepIndex / (STATUS_STEPS.length - 1)) * (100 - 8)}%` }}
                  />
                  
                  {STATUS_STEPS.map((step, idx) => {
                    const isCompleted = idx <= currentStepIndex
                    const isCurrent = idx === currentStepIndex
                    const StepIcon = step.icon
                    return (
                      <div key={step.key} className="relative flex flex-col items-center z-10">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                          isCompleted 
                            ? 'bg-primary border-primary text-primary-foreground' 
                            : 'bg-background border-muted text-muted-foreground'
                        } ${isCurrent ? 'ring-2 ring-primary/30 ring-offset-2' : ''}`}>
                          <StepIcon className="h-4 w-4" />
                        </div>
                        <span className={`text-xs mt-2 font-medium ${isCompleted ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {step.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Cancelled/Returned Notice */}
            {isCancelledOrReturned && (
              <div className="bg-destructive/10 text-destructive p-4 rounded-md text-center">
                <p className="font-medium capitalize">Order {result.order_status}</p>
              </div>
            )}

            {/* Expected Delivery */}
            {result.expected_delivery && !isCancelledOrReturned && result.order_status !== 'delivered' && (
              <div className="bg-green-50 dark:bg-green-950/30 p-4 rounded-md border border-green-200 dark:border-green-800 flex items-center gap-3">
                <Calendar className="h-5 w-5 text-green-600 flex-shrink-0" />
                <div>
                  <p className="text-xs text-green-700 dark:text-green-400 uppercase font-bold">Expected Delivery</p>
                  <p className="text-sm font-semibold text-green-800 dark:text-green-300">{result.expected_delivery}</p>
                </div>
              </div>
            )}

            {/* Delivery Location */}
            {(result.delivery_city || result.delivery_state) && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>Delivering to {[result.delivery_city, result.delivery_state].filter(Boolean).join(', ')}</span>
              </div>
            )}

            {/* Received By */}
            {result.received_by && (
              <div className="bg-green-50 dark:bg-green-950/30 p-3 rounded-md text-sm">
                <span className="text-green-800 dark:text-green-300 font-medium">Received by: {result.received_by}</span>
              </div>
            )}
          </div>

          {/* Order Items */}
          {result.items && result.items.length > 0 && (
            <div className="border rounded-lg p-6">
              <h3 className="font-semibold text-sm uppercase tracking-wide mb-3">Order Items</h3>
              <div className="space-y-2">
                {result.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span>{item.name}</span>
                    <span className="text-muted-foreground">×{item.quantity}</span>
                  </div>
                ))}
                <Separator className="my-2" />
                <div className="flex items-center justify-between font-medium">
                  <span>Total</span>
                  <span>₹{result.total_amount?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          )}

          {/* Order Timeline (from status_history) */}
          {result.status_history && result.status_history.length > 0 && (
            <div className="border rounded-lg p-6">
              <h3 className="font-semibold text-sm uppercase tracking-wide mb-4">Order Timeline</h3>
              <div className="space-y-0">
                {result.status_history.map((entry, index) => (
                  <div key={entry.id} className="relative pl-8 pb-6 last:pb-0">
                    {index < result.status_history.length - 1 && (
                      <div className="absolute left-[11px] top-3 bottom-0 w-0.5 bg-border" />
                    )}
                    <div className={`absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center ${
                      index === 0 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    }`}>
                      {index === 0 ? (
                        <CircleCheck className="h-3 w-3" />
                      ) : (
                        <CircleDashed className="h-3 w-3" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm capitalize">{entry.status}</p>
                      {entry.notes && <p className="text-xs text-muted-foreground mt-0.5">{entry.notes}</p>}
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(entry.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Courier Tracking Timeline (BlueDart) */}
          {result.courier_timeline && result.courier_timeline.length > 0 && (
            <div className="border rounded-lg p-6">
              <h3 className="font-semibold text-sm uppercase tracking-wide mb-4">Shipment Updates</h3>
              <div className="space-y-0">
                {result.courier_timeline.map((scan, index) => (
                  <div key={index} className="relative pl-8 pb-6 last:pb-0">
                    {index < result.courier_timeline.length - 1 && (
                      <div className="absolute left-[11px] top-3 bottom-0 w-0.5 bg-border" />
                    )}
                    <div className={`absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center ${
                      scan.type === 'DL' ? 'bg-green-500' :
                      scan.type === 'PU' ? 'bg-blue-500' :
                      'bg-amber-500'
                    }`}>
                      {scan.type === 'DL' ? (
                        <CheckCircle className="h-3 w-3 text-white" />
                      ) : scan.type === 'PU' ? (
                        <Package className="h-3 w-3 text-white" />
                      ) : (
                        <Clock className="h-3 w-3 text-white" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{scan.description}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                        <span>{scan.date}{scan.time ? ` at ${scan.time}` : ''}</span>
                        {scan.location && (
                          <>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {scan.location}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Track on Courier Website */}
          {result.tracking_url && (
            <a
              href={result.tracking_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 py-2"
            >
              Track on Courier Website <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {/* Back Button */}
          <Button variant="outline" onClick={() => { setResult(null); setError('') }} className="w-full">
            Track Another Order
          </Button>
        </div>
      )}
    </div>
  )
}

export default function BlueDartTrackingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
      <TrackingContent />
    </Suspense>
  )
}
