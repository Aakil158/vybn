import { getOrderById } from "@/lib/services/orders"
import { notFound } from "next/navigation"
import { OrderForm } from "@/components/admin/orders/order-form"

export default async function EditOrderPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const order = await getOrderById(id)

  if (!order) {
    notFound()
  }

  return (
    <div className="container p-8 max-w-7xl mx-auto">
      <OrderForm initialData={order} />
    </div>
  )
}
