import { getCustomerById, getCustomerOrders, getCustomerAddresses } from "@/lib/services/customers"
import { notFound } from "next/navigation"
import { CustomerView } from "@/components/admin/customer-view"

export default async function AdminCustomerDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const customer = await getCustomerById(id)

  if (!customer) {
    notFound()
  }

  const [orders, addresses] = await Promise.all([
    getCustomerOrders(customer.id),
    getCustomerAddresses(customer.id)
  ])

  // Cast orders to any to avoid strict type mismatch if services return strictly typed incompatible Order vs any
  // But our services should be typed. getCustomerOrders returns data which is inferred.
  return (
    <div className="container mx-auto py-10">
      <CustomerView 
        customer={customer} 
        orders={orders as any[]} 
        addresses={addresses as any[]} 
      />
    </div>
  )
}
