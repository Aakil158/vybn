"use client"

import { Order } from "@/lib/types/order"
import { format } from "date-fns"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface OrderInvoiceProps {
  order: Order
}

export function OrderInvoice({ order }: OrderInvoiceProps) {
  return (
    <div className="max-w-[800px] mx-auto p-8 bg-white text-black min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-start mb-12">
        <div>
          <img src="/website-logo-BG-LESS.png" alt="VYBN" className="h-16 mb-4 object-contain" />
          <h1 className="text-3xl font-bold uppercase tracking-tighter">Tax Invoice</h1>
          <p className="text-sm text-gray-500 uppercase font-medium">Order #{order.order_number}</p>
        </div>
        <div className="text-right">
          <div className="font-bold text-xl">VYBN Official</div>
          <p className="text-sm text-gray-500">Contact: +91 95001 02403</p>
          <p className="text-sm text-gray-500">Email: support@vybn.in</p>
          <div className="mt-4">
             <div className="text-xs text-gray-400 uppercase font-bold">Date</div>
             <div className="text-sm font-medium">{format(new Date(order.created_at), "PPP")}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-12 mb-12">
        <div>
          <div className="text-xs text-gray-400 uppercase font-bold mb-2">Billed To</div>
          <div className="font-bold text-lg">{order.shipping_address_snapshot?.full_name || order.customer_name || 'Customer'}</div>
          <div className="text-sm text-gray-600 leading-relaxed">
            {order.shipping_address_snapshot?.address_line1}<br />
            {order.shipping_address_snapshot?.address_line2 && <>{order.shipping_address_snapshot.address_line2}<br /></>}
            {order.shipping_address_snapshot?.city}, {order.shipping_address_snapshot?.state} {order.shipping_address_snapshot?.pincode}<br />
            India
          </div>
          <div className="mt-2 text-sm">
            <span className="text-gray-500">Phone:</span> {order.shipping_address_snapshot?.phone || order.customer_phone || 'N/A'}
          </div>
          <div className="text-sm">
            <span className="text-gray-500">Email:</span> {order.shipping_address_snapshot?.email || order.customer_email || 'N/A'}
          </div>
        </div>
        <div className="bg-gray-50 p-6 rounded-lg border border-gray-100 h-fit">
          <div className="text-xs text-gray-400 uppercase font-bold mb-4">Payment Summary</div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Method</span>
              <span className="font-bold uppercase italic">{order.payment_method || 'N/A'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Status</span>
              <Badge variant={order.payment_status === 'paid' ? 'default' : 'outline'} className="h-5 capitalize rounded-sm">
                {order.payment_status}
              </Badge>
            </div>
            {order.razorpay_payment_id && (
              <div className="pt-2 mt-2 border-t border-gray-200">
                <span className="text-[10px] text-gray-400 uppercase block font-bold">Transaction ID</span>
                <span className="text-xs font-mono break-all">{order.razorpay_payment_id}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-12">
        <div className="text-xs text-gray-400 uppercase font-bold mb-2">Order Items</div>
        <Table className="border-y border-gray-100">
          <TableHeader className="bg-gray-50">
            <TableRow>
              <TableHead className="font-bold text-black uppercase text-xs">Description</TableHead>
              <TableHead className="text-right font-bold text-black uppercase text-xs">Qty</TableHead>
              <TableHead className="text-right font-bold text-black uppercase text-xs">Unit Price</TableHead>
              <TableHead className="text-right font-bold text-black uppercase text-xs">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.items?.map((item) => (
              <TableRow key={item.id} className="border-gray-100">
                <TableCell>
                  <div className="font-bold">{item.product_name}</div>
                  {item.variant_attributes && (
                    <div className="text-xs text-gray-500 mt-0.5">
                      {Object.entries(item.variant_attributes).map(([key, val]) => `${key}: ${typeof val === 'object' && val !== null && 'name' in val ? val.name : val}`).join(', ')}
                    </div>
                  )}
                  <div className="text-[10px] text-gray-400 font-mono mt-0.5">SKU: {item.sku || 'N/A'}</div>
                </TableCell>
                <TableCell className="text-right font-medium">{item.quantity}</TableCell>
                <TableCell className="text-right font-medium">₹{item.unit_price.toLocaleString()}</TableCell>
                <TableCell className="text-right font-bold italic">₹{item.line_total.toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Totals Section */}
      <div className="flex justify-end">
        <div className="w-full max-w-[300px] space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-bold">₹{order.subtotal.toLocaleString()}</span>
          </div>
          {order.discount_amount > 0 && (
            <div className="flex justify-between text-sm text-green-600 font-medium">
              <span>Discount</span>
              <span>-₹{order.discount_amount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Shipping</span>
            <span className="font-bold">₹{order.shipping_cost.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm pb-3 border-b border-gray-100">
            <span className="text-gray-500">Tax</span>
            <span className="font-bold">₹{order.tax_amount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center bg-black text-white p-4 -mx-4 rounded-lg">
            <span className="text-lg font-bold uppercase tracking-tight">Total Payment</span>
            <span className="text-2xl font-black italic underline decoration-primary decoration-4 underline-offset-4">₹{order.total_amount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-20 pt-8 border-t border-gray-100 text-center text-[10px] text-gray-400 uppercase font-bold tracking-widest print:mt-12">
        Thank you for choosing VYBN Official • Shop Online at vybn.in
      </div>
    </div>
  )
}
