"use client"

import { Button } from "@/components/ui/button"

interface PrintOrderButtonProps {
    orderId: string
}

export function PrintOrderButton({ orderId }: PrintOrderButtonProps) {
    const handlePrint = () => {
        // Open the API route which returns the PDF as attachment
        const invoiceUrl = `/api/orders/${orderId}/invoice`
        window.open(invoiceUrl, '_blank')
    }

    return (
        <Button variant="outline" size="sm" onClick={handlePrint}>
            Download Invoice
        </Button>
    )
}
