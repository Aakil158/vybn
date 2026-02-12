"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Order, OrderStatus, AwbHistoryEntry } from "@/lib/types/order"
import { updateOrderStatus } from "@/lib/services/orders"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Printer, ArrowLeft, Truck, Package, User, CreditCard, Mail, Phone, ExternalLink, History, Calendar, Edit3, Save, X } from "lucide-react"
import Link from "next/link"
import { updateShippingInfo } from "@/lib/services/orders"
import { Input } from "@/components/ui/input"
import {
  generateOrderAWB,
  registerOrderPickup,
  cancelOrderAWB,
  cancelOrderPickup,
  syncOrderTracking,
} from "@/lib/actions/admin-orders"
import { updateShippingMethod } from "@/lib/services/orders"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface OrderViewProps {
  order: Order
  currentUserId: string
}

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
  'refunded',
]

export function OrderView({ order, currentUserId }: OrderViewProps) {
  const router = useRouter()
  const [status, setStatus] = useState<OrderStatus>(order.order_status)
  const [shippingMethod, setShippingMethod] = useState<'Manual' | 'BlueDart'>(order.shipping_method || 'Manual')
  const [isUpdating, setIsUpdating] = useState(false)
  const [isEditingShipping, setIsEditingShipping] = useState(false)
  const [shippingData, setShippingData] = useState({
    tracking_number: order.bluedart_tracking_number || '',
    awb: order.bluedart_awb || '',
    estimated_delivery: order.estimated_delivery_date ? format(new Date(order.estimated_delivery_date), 'yyyy-MM-dd') : ''
  })
  const [isProcessingBlueDart, setIsProcessingBlueDart] = useState(false)
  // Optimistic local state for AWB and history
  const [localAwb, setLocalAwb] = useState(order.bluedart_awb || '')
  const [awbHistory, setAwbHistory] = useState<AwbHistoryEntry[]>(
    Array.isArray(order.bluedart_awb_history) ? order.bluedart_awb_history : []
  )

  const handleStatusChange = async (newStatus: OrderStatus) => {
    setIsUpdating(true)
    try {
      await updateOrderStatus(order.id, newStatus, `Status updated to ${newStatus}`, currentUserId)
      setStatus(newStatus)
      router.refresh()
      toast.success("Status updated")
    } catch (error) {
      console.error("Failed to update status", error)
      toast.error("Error updating status")
    } finally {
      setIsUpdating(false)
    }
  }
  const handleSaveShipping = async () => {
    setIsUpdating(true)
    try {
      await updateShippingInfo(
        order.id,
        shippingData.tracking_number,
        shippingData.awb,
        shippingData.estimated_delivery
      )
      setIsEditingShipping(false)
      router.refresh()
      toast.success("Shipping info updated")
    } catch (error) {
      console.error("Failed to update shipping info", error)
      toast.error("Error updating shipping info")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleShippingMethodChange = async (method: 'Manual' | 'BlueDart') => {
    setIsUpdating(true)
    try {
      const success = await updateShippingMethod(order.id, method)
      if (success) {
        setShippingMethod(method)
        toast.success(`Shipping method updated to ${method}`)
        router.refresh()
      } else {
        toast.error("Failed to update shipping method")
      }
    } catch (error) {
      console.error("Failed to update shipping method", error)
      toast.error("Error updating shipping method")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleGenerateAWB = async () => {
    console.log(`[OrderView] handleGenerateAWB triggered for Order ID: ${order.id}`);
    if (!confirm('Generate AWB for this order?')) {
        console.log(`[OrderView] AWB generation cancelled by user`);
        return;
    }
    setIsProcessingBlueDart(true);
    try {
        console.log(`[OrderView] Calling generateOrderAWB server action...`);
        const result = await generateOrderAWB(order.id);
        console.log(`[OrderView] generateOrderAWB Result:`, result);
        if (result.success) {
            toast.success("AWB Generated Successfully");
            router.refresh();
        } else {
            console.error(`[OrderView] AWB generation failed:`, result.error);
            toast.error("Failed to generate AWB: " + result.error);
        }
    } catch (e) {
        console.error(`[OrderView] Unexpected error in handleGenerateAWB:`, e);
        toast.error("An error occurred");
    } finally {
        setIsProcessingBlueDart(false);
    }
  };

  const handleRegisterPickup = async () => {
    console.log(`[OrderView] handleRegisterPickup triggered for Order ID: ${order.id}`);
    if (!confirm('Register pickup for this order?')) {
        console.log(`[OrderView] Pickup registration cancelled by user`);
        return;
    }
    setIsProcessingBlueDart(true);
    try {
        console.log(`[OrderView] Calling registerOrderPickup server action...`);
        const result = await registerOrderPickup(order.id);
        console.log(`[OrderView] registerOrderPickup Result:`, result);
        if (result.success) {
            toast.success("Pickup Registered Successfully");
            router.refresh();
        } else {
            console.error(`[OrderView] Pickup registration failed:`, result.error);
            toast.error("Failed to register pickup: " + result.error);
        }
    } catch (e) {
        console.error(`[OrderView] Unexpected error in handleRegisterPickup:`, e);
        toast.error("An error occurred");
    } finally {
        setIsProcessingBlueDart(false);
    }
  };

  const handleCancelAWB = async () => {
     console.log(`[OrderView] handleCancelAWB triggered for Order ID: ${order.id}`);
     if (!confirm('Are you sure you want to cancel this AWB?')) {
         console.log(`[OrderView] AWB cancellation cancelled by user`);
         return;
     }
     setIsProcessingBlueDart(true);
     try {
         console.log(`[OrderView] Calling cancelOrderAWB server action...`);
         const result = await cancelOrderAWB(order.id);
         console.log(`[OrderView] cancelOrderAWB Result:`, result);
         // Always update local state since cancel always cleans up DB now
         if (result.success) {
           if (localAwb) {
             setAwbHistory(prev => [...prev, {
               awb: localAwb,
               label_url: order.bluedart_label_pdf_url || undefined,
               estimated_delivery_date: order.estimated_delivery_date || undefined,
               cancelled_at: new Date().toISOString(),
             }]);
           }
           setLocalAwb('');

           if (result.alreadyCancelled) {
             toast.info('AWB was already cancelled. Page updated.');
           } else if (result.bluedartWarning) {
             toast.success('AWB cleared from your records.');
           } else {
             toast.success('AWB Cancelled Successfully');
           }
           router.refresh();
         } else {
           toast.error(result.error || 'Failed to cancel AWB');
         }
     } catch (e) {
         console.error(`[OrderView] Unexpected error in handleCancelAWB:`, e);
         toast.error(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
     } finally {
         setIsProcessingBlueDart(false);
     }
  };

  const handleCancelPickup = async () => {
     console.log(`[OrderView] handleCancelPickup triggered for Order ID: ${order.id}`);
     if (!confirm('Are you sure you want to cancel this pickup?')) {
         console.log(`[OrderView] Pickup cancellation cancelled by user`);
         return;
     }
     setIsProcessingBlueDart(true);
     try {
         console.log(`[OrderView] Calling cancelOrderPickup server action...`);
         const result = await cancelOrderPickup(order.id);
         console.log(`[OrderView] cancelOrderPickup Result:`, result);
         if (result.success) {
             toast.success("Pickup Cancelled");
             router.refresh();
         } else {
             console.error(`[OrderView] Pickup cancellation failed:`, result.error);
             toast.error("Failed to cancel pickup: " + result.error);
         }
     } catch (e) {
         console.error(`[OrderView] Unexpected error in handleCancelPickup:`, e);
         toast.error("An error occurred");
     } finally {
         setIsProcessingBlueDart(false);
     }
  };

  const handleSyncTracking = async () => {
     setIsProcessingBlueDart(true);
     try {
         const result = await syncOrderTracking(order.id);
         if (result.success) {
             toast.success("Tracking Updated: " + (result.tracking?.status || 'Synced'));
             router.refresh();
         } else {
             toast.error("Failed to sync tracking: " + result.error);
         }
     } catch (e) {
         toast.error("An error occurred");
     } finally {
         setIsProcessingBlueDart(false);
     }
  };

  const handleDownloadLabel = () => {
      if (order.bluedart_label_pdf_url) {
          // Label is stored as a URL (Supabase storage or data URI)
          const link = document.createElement('a');
          link.href = order.bluedart_label_pdf_url;
          link.target = '_blank';
          link.download = `Label-${order.bluedart_awb}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      } else {
          toast.error("No label available");
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/orders">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">Order #{order.order_number}</h1>
              <Badge variant={status === 'delivered' ? 'default' : status === 'cancelled' ? 'destructive' : 'secondary'} className="capitalize h-6">
                {status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Placed on {format(new Date(order.created_at), "PPP p")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" asChild>
                <Link href={`/admin/orders/${order.id}/invoice`}>
                    <Printer className="mr-2 h-4 w-4" />
                    Print Invoice
                </Link>
            </Button>
            {order.invoice_url && (
              <Button variant="outline" size="sm" asChild>
                <a href={order.invoice_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  PDF Invoice
                </a>
              </Button>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-6 md:col-span-2">
          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items?.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-4">
                            {item.product?.images?.[0]?.url && (
                                <img
                                    src={item.product?.images?.[0]?.url}
                                    alt={item.product_name}
                                    className="h-12 w-12 object-cover rounded-md bg-muted"
                                />
                            )}
                            <div>
                                <p className="font-medium">{item.product_name}</p>
                                {item.variant_attributes && (
                                    <p className="text-sm text-muted-foreground">
                                        {Object.entries(item.variant_attributes).map(([key, val]) => `${key}: ${typeof val === 'object' && val !== null && 'name' in val ? val.name : val}`).join(', ')}
                                    </p>
                                )}
                                <p className="text-xs text-muted-foreground">SKU: {item.sku || 'N/A'}</p>
                            </div>
                        </div>
                      </TableCell>
                      <TableCell>₹{item.unit_price.toLocaleString()}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell className="text-right">₹{item.line_total.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Separator className="my-4" />
            </CardContent>
          </Card>
          {/* Summary / Totals */}
          <Card className="border-none shadow-none bg-muted/20">
            <CardContent className="p-6">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">₹{order.subtotal.toLocaleString()}</span>
                </div>
                {order.discount_amount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount {order.coupon_code ? `(${order.coupon_code})` : ''}</span>
                    <span>-₹{order.discount_amount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">₹{order.shipping_cost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-medium">₹{order.tax_amount.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center py-2">
                  <span className="text-base font-semibold">Total Amount</span>
                  <span className="text-2xl font-bold">₹{order.total_amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-end pt-2">
                  <Badge variant={order.payment_status === 'paid' ? 'default' : 'outline'} className="capitalize h-7 px-3">
                    {order.payment_status === 'paid' ? 'Full Payment Received' : `Payment Status: ${order.payment_status}`}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Conditionally render Shipping Management based on method */}
          {shippingMethod === 'BlueDart' ?
            <Card className="border-l-4 border-l-blue-600">
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                    <Truck className="h-5 w-5 text-blue-600" />
                    Blue Dart Integration
                </CardTitle>
                <CardDescription>Manage AWB, Pickups and Label</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Expected Delivery Date */}
                {order.estimated_delivery_date && (
                  <div className="bg-green-50 dark:bg-green-950/30 p-3 rounded-md border border-green-200 dark:border-green-800 flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-xs text-green-700 dark:text-green-400 uppercase font-bold">Expected Delivery</p>
                      <p className="text-sm font-semibold text-green-800 dark:text-green-300">
                        {format(new Date(order.estimated_delivery_date), 'EEEE, MMMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                )}
                {!localAwb ? (
                    <div className="bg-yellow-50 dark:bg-yellow-950/30 p-4 rounded-md border border-yellow-200 dark:border-yellow-800">
                        <p className="text-sm text-yellow-800 dark:text-yellow-300 mb-3">No AWB generated yet.</p>
                        <Button
                            onClick={handleGenerateAWB}
                            disabled={isProcessingBlueDart}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            {isProcessingBlueDart ? 'Generating...' : 'Generate AWB'}
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-md">
                            <div>
                                <p className="text-xs text-muted-foreground uppercase font-bold">AWB Number</p>
                                <p className="text-lg font-mono font-medium text-blue-700">{localAwb}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground uppercase font-bold">Status</p>
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline">{order.bluedart_tracking_data?.status || 'N/A'}</Badge>
                                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleSyncTracking} disabled={isProcessingBlueDart}>
                                        <History className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>

                            {order.bluedart_pickup_token && (
                                <div className="col-span-2 border-t pt-2 mt-2">
                                    <p className="text-xs text-muted-foreground uppercase font-bold">Pickup Token</p>
                                    <p className="text-md font-mono text-green-700">{order.bluedart_pickup_token}</p>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                           <Button variant="outline" size="sm" onClick={handleDownloadLabel} disabled={!order.bluedart_label_pdf_url}>
                                <Printer className="h-4 w-4 mr-2" />
                                Print Label
                           </Button>

                           {order.bluedart_awb && (
                               <a
                                 href={`/track-order?order_number=${order.order_number}&phone=${(order.shipping_address_snapshot as any)?.phone}`}
                                 target="_blank"
                                 rel="noopener noreferrer"
                               >
                                   <Button variant="outline" size="sm">
                                       <ExternalLink className="h-4 w-4 mr-2" />
                                       Track
                                   </Button>
                               </a>
                           )}

                           {!order.bluedart_pickup_token ? (
                               <Button size="sm" onClick={handleRegisterPickup} disabled={isProcessingBlueDart}>
                                   <Truck className="h-4 w-4 mr-2" />
                                   Register Pickup
                               </Button>
                           ) : (
                               <Button variant="destructive" size="sm" onClick={handleCancelPickup} disabled={isProcessingBlueDart}>
                                   Cancel Pickup
                               </Button>
                           )}

                           <Button variant="destructive" size="sm" onClick={handleCancelAWB} disabled={isProcessingBlueDart}>
                               Cancel AWB
                           </Button>
                        </div>

                        {/* Tracking Timeline */}
                        {order.bluedart_tracking_data?.timeline && order.bluedart_tracking_data.timeline.length > 0 && (
                            <div className="mt-6 border rounded-md">
                                <div className="bg-muted/50 px-4 py-2 border-b">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Tracking History</h4>
                                </div>
                                <div className="p-4 space-y-0">
                                    {order.bluedart_tracking_data.timeline.map((scan: any, index: number) => (
                                        <div key={index} className="relative pl-6 pb-6 last:pb-0">
                                            {/* Line */}
                                            {index < order.bluedart_tracking_data.timeline.length - 1 && (
                                                <div className="absolute left-[9px] top-2 bottom-0 w-px bg-border" />
                                            )}
                                            {/* Dot */}
                                            <div className={`absolute left-0 top-1.5 w-5 h-5 rounded-full flex items-center justify-center border ${
                                                scan.type === 'DL' ? 'bg-green-100 border-green-200 text-green-600' :
                                                scan.type === 'PU' ? 'bg-blue-100 border-blue-200 text-blue-600' :
                                                'bg-gray-100 border-gray-200 text-gray-500'
                                            }`}>
                                                <div className={`w-2 h-2 rounded-full ${
                                                    scan.type === 'DL' ? 'bg-green-600' :
                                                    scan.type === 'PU' ? 'bg-blue-600' :
                                                    'bg-gray-500'
                                                }`} />
                                            </div>
                                            
                                            <div>
                                                <p className="text-sm font-medium">{scan.scan}</p>
                                                <div className="flex flex-wrap gap-x-2 text-xs text-muted-foreground mt-0.5">
                                                    <span>{scan.date} {scan.time}</span>
                                                    {scan.location && <span>• {scan.location}</span>}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ──── Past AWBs History ──── */}
                {awbHistory.length > 0 && (
                  <div className="mt-6 border rounded-md">
                    <div className="bg-muted/50 px-4 py-2 border-b">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Past AWBs (Cancelled)</h4>
                    </div>
                    <div className="divide-y">
                      {awbHistory.map((entry, idx) => (
                        <div key={idx} className="p-4 opacity-70">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-xs text-muted-foreground uppercase font-bold">AWB Number</p>
                              <p className="text-sm font-mono text-muted-foreground">{entry.awb}</p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground uppercase font-bold">Cancelled At</p>
                              <p className="text-sm text-muted-foreground">
                                {format(new Date(entry.cancelled_at), 'MMM d, yyyy h:mm a')}
                              </p>
                            </div>
                            {entry.estimated_delivery_date && (
                              <div>
                                <p className="text-xs text-muted-foreground uppercase font-bold">Est. Delivery</p>
                                <p className="text-sm text-muted-foreground">
                                  {format(new Date(entry.estimated_delivery_date), 'MMM d, yyyy')}
                                </p>
                              </div>
                            )}
                          </div>
                          {entry.label_url && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="mt-2 text-xs"
                              onClick={() => {
                                const link = document.createElement('a');
                                link.href = entry.label_url!;
                                link.target = '_blank';
                                link.download = `Label-${entry.awb}.pdf`;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                              }}
                            >
                              <Printer className="h-3 w-3 mr-1" />
                              Download Old Label
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
            </CardContent>
            </Card>
          :
            <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div className="space-y-1">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  Manual Shipping Details
                </CardTitle>
                <CardDescription>Update manual tracking info</CardDescription>
              </div>
              {!isEditingShipping ? (
                <Button variant="outline" size="sm" onClick={() => setIsEditingShipping(true)}>
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit Details
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setIsEditingShipping(false)}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button variant="default" size="sm" onClick={handleSaveShipping} disabled={isUpdating}>
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {isEditingShipping ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label>Tracking Number</Label>
                    <Input
                      value={shippingData.tracking_number}
                      onChange={(e) => setShippingData({...shippingData, tracking_number: e.target.value})}
                      placeholder="e.g. 54321678"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>BlueDart AWB</Label>
                    <Input
                      value={shippingData.awb}
                      onChange={(e) => setShippingData({...shippingData, awb: e.target.value})}
                      placeholder="AWB Number"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Est. Delivery Date</Label>
                    <Input
                      type="date"
                      value={shippingData.estimated_delivery}
                      onChange={(e) => setShippingData({...shippingData, estimated_delivery: e.target.value})}
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase font-semibold">Tracking Number</p>
                    <p className="text-sm font-medium">{order.bluedart_tracking_number || 'Not available'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase font-semibold">AWB Number</p>
                    <p className="text-sm font-medium">{order.bluedart_awb || 'Not available'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase font-semibold">Est. Delivery</p>
                    <p className="text-sm font-medium">
                      {order.estimated_delivery_date ? format(new Date(order.estimated_delivery_date), "MMM d, yyyy") : 'Not set'}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          }

          {/* History / Timeline */}
          <Card>
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <History className="h-5 w-5 text-primary" />
                  Order Activity
                </CardTitle>
                <CardDescription>Timeline of status changes and notes</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="relative space-y-6 before:absolute before:inset-0 before:ml-5 before:h-full before:w-0.5 before:bg-muted">
                  {order.status_history?.map((history, idx) => (
                    <div key={history.id} className="relative flex items-start gap-6 leading-none">
                      <div className={cn(
                        "z-10 flex size-10 items-center justify-center rounded-full border bg-background text-primary shadow-sm",
                        idx === 0 && "ring-2 ring-primary ring-offset-2"
                      )}>
                        <Package className="size-5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold capitalize">{history.status}</p>
                          <time className="text-xs text-muted-foreground">
                            {format(new Date(history.created_at), "MMM d, h:mm a")}
                          </time>
                        </div>
                        {history.notes && <p className="text-sm text-muted-foreground leading-normal">{history.notes}</p>}
                        {history.changed_by && <p className="text-[10px] text-muted-foreground italic">Updated by: {history.changed_by}</p>}
                      </div>
                    </div>
                  ))}
                </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Status Actions */}
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Package className="h-4 w-4" />
                Update Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid gap-2">
                    <Select
                        value={status}
                        onValueChange={(val: OrderStatus) => handleStatusChange(val)}
                        disabled={isUpdating}
                    >
                        <SelectTrigger className="h-10 bg-background">
                            <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                            {ORDER_STATUSES.map((s) => (
                                <SelectItem key={s} value={s} className="capitalize">
                                    {s}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <p className="text-[10px] text-muted-foreground px-1">
                  Changing status will trigger notifications to the customer and update inventory if applicable.
                </p>
            </CardContent>
          </Card>

          {/* Payment Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Method</span>
                    <span className="text-sm font-medium uppercase">{order.payment_method || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge variant={order.payment_status === 'paid' ? 'default' : 'secondary'} className="h-5 capitalize">
                        {order.payment_status}
                    </Badge>
                </div>
                {order.razorpay_payment_id && (
                  <div className="pt-2 border-t">
                    <p className="text-[10px] text-muted-foreground uppercase font-semibold">Razorpay ID</p>
                    <p className="text-xs font-mono truncate">{order.razorpay_payment_id}</p>
                  </div>
                )}
            </CardContent>
          </Card>

          {/* Customer Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4" />
                Customer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {(order.customer_name || order.user?.full_name || order.shipping_address_snapshot?.full_name || 'G')[0]}
                  </div>
                  <div className="grid gap-0.5">
                    <span className="text-sm font-bold tracking-tight">
                      {order.customer_name || order.user?.full_name || order.shipping_address_snapshot?.full_name || 'Guest Customer'}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase">{order.user_id ? 'Registered User' : 'Guest'}</span>
                  </div>
                </div>
                <div className="grid gap-2 border-t pt-4">
                   <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                     <u className="hidden"><Mail className="h-3.5 w-3.5" /></u>
                     <Mail className="h-3.5 w-3.5" />
                     <a href={`mailto:${order.customer_email || order.user?.email || order.shipping_address_snapshot?.email}`} className="truncate">
                        {order.customer_email || order.user?.email || order.shipping_address_snapshot?.email || 'No email provided'}
                     </a>
                   </div>
                   <div className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                     <u className="hidden"><Phone className="h-3.5 w-3.5" /></u>
                     <Phone className="h-3.5 w-3.5" />
                     <a href={`tel:${order.customer_phone || order.user?.phone || order.shipping_address_snapshot?.phone}`}>
                        {order.customer_phone || order.user?.phone || order.shipping_address_snapshot?.phone || 'No phone provided'}
                     </a>
                   </div>
                </div>
            </CardContent>
          </Card>

          {/* Shipping Method Selection */}
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Truck className="h-4 w-4" />
                Delivery Channel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs 
                value={shippingMethod} 
                onValueChange={(v) => handleShippingMethodChange(v as 'Manual' | 'BlueDart')} 
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="Manual" className="flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Manual
                  </TabsTrigger>
                  <TabsTrigger value="BlueDart" className="flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    BlueDart
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent>
                {(() => {
                  const resolvedAddress = order.shipping_address_snapshot || order.shipping_address;
                  if (resolvedAddress) {
                    return (
                      <div className="text-sm space-y-1.5 leading-relaxed">
                        <p className="font-semibold">{resolvedAddress.full_name}</p>
                        <p className="text-muted-foreground">{resolvedAddress.address_line1}</p>
                        {resolvedAddress.address_line2 && <p className="text-muted-foreground">{resolvedAddress.address_line2}</p>}
                        <p className="text-muted-foreground">
                            {resolvedAddress.city}, {resolvedAddress.state} {resolvedAddress.pincode}
                        </p>
                        <div className="pt-2 flex items-center gap-2 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {resolvedAddress.phone}
                        </div>
                      </div>
                    );
                  }
                  return <p className="text-sm text-muted-foreground italic">No shipping address provided.</p>;
                })()}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
