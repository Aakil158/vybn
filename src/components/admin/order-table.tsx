"use client"

import Link from "next/link"
import { Order } from "@/lib/types/order"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"
import { format } from "date-fns"

interface OrderTableProps {
  orders: Order[]
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'secondary'
    case 'confirmed': return 'default'
    case 'processing': return 'default'
    case 'shipped': return 'secondary' // Blue-ish in shadcn if customizable, else secondary
    case 'delivered': return 'outline' // Green usually, but 'outline' for now or custom class
    case 'cancelled': return 'destructive'
    case 'returned': return 'destructive'
    case 'refunded': return 'destructive'
    default: return 'secondary'
  }
}

export function OrderTable({ orders }: OrderTableProps) {
  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>Total</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={7}
                className="text-center h-24 text-muted-foreground"
              >
                No orders found.
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">
                  {order.order_number}
                </TableCell>
                <TableCell>
                  {format(new Date(order.created_at), "MMM d, yyyy")}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{order.customer_name || 'Guest'}</span>
                    <span className="text-xs text-muted-foreground">{order.customer_email || order.customer_phone}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusColor(order.order_status) as any}>
                    {order.order_status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={order.payment_status === 'paid' ? 'outline' : 'secondary'}>
                    {order.payment_status}
                  </Badge>
                </TableCell>
                <TableCell>
                    ₹{order.total_amount.toLocaleString()}
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/admin/orders/${order.id}`}>
                    <Button variant="ghost" size="icon">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
