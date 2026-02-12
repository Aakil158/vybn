import { createAdminClient } from '@/utils/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { format } from 'date-fns'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default async function CouponDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createAdminClient()
  
  // Fetch coupon details
  const { data: coupon, error } = await supabase
    .from('coupons')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching coupon:', error)
    console.error('Params ID:', id)
  }

  if (!coupon) {
    return (
        <div className="p-8">
            <h1 className="text-xl font-bold text-red-500">Coupon not found</h1>
            <p className="text-muted-foreground">ID: {id}</p>
            {error && <pre className="mt-4 p-4 bg-gray-100 rounded text-xs">{JSON.stringify(error, null, 2)}</pre>}
        </div>
    )
  }

  // Fetch orders using this coupon
  const { data: orders } = await supabase
    .from('orders')
    .select('id, order_number, customer_name, customer_email, total_amount, coupon_discount, created_at')
    .eq('coupon_code', coupon.code)
    .order('created_at', { ascending: false })

  const totalUsage = orders?.length || 0
  const totalDiscountGiven = orders?.reduce((sum, order) => sum + (Number(order.coupon_discount) || 0), 0) || 0

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-7xl animate-in fade-in duration-500">
      <div className="mb-6">
        <Link href="/admin/coupons">
            <Button variant="ghost" className="gap-2">
                <ArrowLeft size={16} /> Back to Coupons
            </Button>
        </Link>
      </div>

      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-3xl font-black uppercase tracking-tighter">Coupon: {coupon.code}</h1>
        <p className="text-muted-foreground">Usage details and history</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Usage</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{totalUsage}</div>
            </CardContent>
        </Card>
        <Card>
             <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Discount Given</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">₹{totalDiscountGiven.toLocaleString()}</div>
            </CardContent>
        </Card>
        <Card>
             <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Current Config</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-sm">
                    {coupon.discount_type === 'flat' ? `₹${coupon.value} OFF` : `${coupon.value}% OFF`}
                    {coupon.max_discount && ` (Up to ₹${coupon.max_discount})`}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                    Min Order: ₹{coupon.min_order_value}
                </div>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Usage History</CardTitle>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Order Amount</TableHead>
                <TableHead className="text-right">Discount Given</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {orders?.map((order) => (
                <TableRow key={order.id}>
                    <TableCell className="font-mono">{order.order_number}</TableCell>
                    <TableCell>{format(new Date(order.created_at), 'dd MMM yyyy, HH:mm')}</TableCell>
                    <TableCell>
                        <div className="font-medium">{order.customer_name || 'Guest'}</div>
                        <div className="text-xs text-muted-foreground">{order.customer_email}</div>
                    </TableCell>
                    <TableCell>₹{order.total_amount}</TableCell>
                    <TableCell className="text-right font-medium text-green-600">
                        -₹{order.coupon_discount}
                    </TableCell>
                </TableRow>
                ))}
                {(!orders || orders.length === 0) && (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No usage history yet
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  )
}
