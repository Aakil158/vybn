import { getOrderById } from "@/lib/services/orders"
import { notFound } from "next/navigation"
import { OrderInvoice } from "@/components/admin/order-invoice"
import { InvoiceControls } from "@/components/admin/invoice-controls"

export default async function InvoicePage({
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
    <div className="min-h-screen bg-gray-100 py-8 print:p-0 print:bg-white">
      {/* Controls - Hidden during print */}
      <InvoiceControls orderId={id} />

      {/* Invoice Layout */}
      <div className="print:shadow-none shadow-xl">
        <OrderInvoice order={order} />
      </div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body { background: white !important; }
          .print\\:hidden { display: none !important; }
          .shadow-xl { box-shadow: none !important; }
          @page { margin: 1.5cm; }
        }
      `}} />
    </div>
  )
}
