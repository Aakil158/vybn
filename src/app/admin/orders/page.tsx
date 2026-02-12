import { getAllOrders } from '@/lib/services/orders'
import { DataTable } from '@/components/ui/data-table'
import { columns } from '@/components/admin/orders/columns'
import { Input } from '@/components/ui/input'
import { Search, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>
}) {
  const params = await searchParams
  const page = Number(params.page) || 1
  const limit = 20
  const offset = (page - 1) * limit

  const { orders } = await getAllOrders({
    search: params.q,
    limit,
    offset
  })

  return (
    <div className="container mx-auto py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
           <h2 className="text-3xl font-bold tracking-tight">Orders</h2>
           <p className="text-muted-foreground">Manage customer orders</p>
        </div>
        <Link href="/admin/orders/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" /> Create Order
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
           <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
           <form>
             <Input 
               name="q" 
               placeholder="Search orders..." 
               className="pl-9" 
               defaultValue={params.q}
              />
           </form>
        </div>
      </div>

      <DataTable columns={columns} data={orders} showSearch={false} />
    </div>
  )
}
