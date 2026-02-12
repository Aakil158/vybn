import { getOrderById } from "@/lib/services/orders"
import { notFound } from "next/navigation"
import { OrderView } from "@/components/admin/order-view"
import { createClient } from "@/utils/supabase/server"

export default async function AdminOrderDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const order = await getOrderById(id)

  if (!order) {
    notFound()
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="container mx-auto py-10">
      <OrderView order={order} currentUserId={user?.id || ''} />
    </div>
  )
}
