"use client"

import { Button } from "@/components/ui/button"
import { Printer, ArrowLeft } from "lucide-react"
import Link from "next/link"

interface InvoiceControlsProps {
  orderId: string
}

export function InvoiceControls({ orderId }: InvoiceControlsProps) {
  return (
    <div className="max-w-[800px] mx-auto mb-6 flex justify-between items-center px-4 print:hidden">
      <Link href={`/admin/orders/${orderId}`}>
        <Button variant="outline" size="sm">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Order
        </Button>
      </Link>
      <Button onClick={() => window.print()} className="bg-black text-white hover:bg-zinc-800">
        <Printer className="mr-2 h-4 w-4" />
        Print Invoice
      </Button>
    </div>
  )
}
