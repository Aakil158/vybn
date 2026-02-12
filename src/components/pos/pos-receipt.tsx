'use client'

import { forwardRef } from 'react'
import { format } from 'date-fns'

interface ReceiptItem {
  name: string
  quantity: number
  price: number
}

interface ReceiptData {
  orderNumber: string
  items: ReceiptItem[]
  subtotal: number
  tax: number
  total: number
  paymentMethod: string
  amountPaid?: number
  change?: number
  cashierName?: string
  date: Date
}

interface POSReceiptProps {
  data: ReceiptData
  storeName?: string
  storeAddress?: string
  storePhone?: string
  storeGST?: string
}

export const POSReceipt = forwardRef<HTMLDivElement, POSReceiptProps>(
  ({ data, storeName = 'VYBN Store', storeAddress, storePhone, storeGST }, ref) => {
    return (
      <div 
        ref={ref}
        className="pos-receipt bg-white text-black p-4 font-mono text-[10px] w-[280px] mx-auto print:shadow-none"
        style={{ fontFamily: '"Courier New", Courier, monospace' }}
      >
        {/* Header */}
        <div className="text-center border-b-2 border-dashed border-black pb-3 mb-3">
          <h1 className="text-lg font-bold uppercase tracking-wider">{storeName}</h1>
          {storeAddress && <p className="text-[9px]">{storeAddress}</p>}
          {storePhone && <p className="text-[9px]">Tel: {storePhone}</p>}
          {storeGST && <p className="text-[9px]">GSTIN: {storeGST}</p>}
        </div>

        {/* Order Info */}
        <div className="border-b border-dashed border-black pb-2 mb-2">
          <div className="flex justify-between">
            <span>Order #:</span>
            <span className="font-bold">{data.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span>Date:</span>
            <span>{format(data.date, 'dd/MM/yyyy')}</span>
          </div>
          <div className="flex justify-between">
            <span>Time:</span>
            <span>{format(data.date, 'HH:mm:ss')}</span>
          </div>
          {data.cashierName && (
            <div className="flex justify-between">
              <span>Cashier:</span>
              <span>{data.cashierName}</span>
            </div>
          )}
        </div>

        {/* Items Header */}
        <div className="flex justify-between font-bold border-b border-black pb-1 mb-2">
          <span className="flex-1">ITEM</span>
          <span className="w-8 text-center">QTY</span>
          <span className="w-16 text-right">AMOUNT</span>
        </div>

        {/* Items */}
        <div className="border-b border-dashed border-black pb-2 mb-2 space-y-1">
          {data.items.map((item, index) => (
            <div key={index} className="flex justify-between items-start">
              <span className="flex-1 text-[9px] uppercase leading-tight pr-1">
                {item.name}
              </span>
              <span className="w-8 text-center">{item.quantity}</span>
              <span className="w-16 text-right">
                ₹{(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="space-y-1 border-b border-dashed border-black pb-2 mb-2">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>₹{data.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[9px]">
            <span>GST (Included):</span>
            <span>₹{data.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-sm pt-1">
            <span>TOTAL:</span>
            <span>₹{data.total.toFixed(2)}</span>
          </div>
        </div>

        {/* Payment Info */}
        <div className="border-b border-dashed border-black pb-2 mb-3">
          <div className="flex justify-between">
            <span>Payment:</span>
            <span className="uppercase">{data.paymentMethod}</span>
          </div>
          {data.amountPaid && (
            <div className="flex justify-between">
              <span>Amount Paid:</span>
              <span>₹{data.amountPaid.toFixed(2)}</span>
            </div>
          )}
          {data.change && data.change > 0 && (
            <div className="flex justify-between font-bold">
              <span>Change:</span>
              <span>₹{data.change.toFixed(2)}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-[9px] space-y-1">
          <p>Thank you for shopping with us!</p>
          <p className="text-[8px] text-gray-600">
            Exchange/Return within 7 days with receipt
          </p>
          <div className="pt-2">
            <div className="h-8 w-full bg-black mx-auto" style={{ maxWidth: '200px' }}>
              {/* Barcode placeholder */}
            </div>
            <p className="text-[8px] mt-1">{data.orderNumber}</p>
          </div>
        </div>

        {/* Print Styles */}
        <style jsx>{`
          @media print {
            .pos-receipt {
              position: fixed;
              top: 0;
              left: 0;
              width: 80mm;
              padding: 5mm;
              margin: 0;
              box-shadow: none;
              background: white;
            }
          }
        `}</style>
      </div>
    )
  }
)

POSReceipt.displayName = 'POSReceipt'

// Print function
export function printReceipt(receiptRef: React.RefObject<HTMLDivElement>) {
  if (!receiptRef.current) return
  
  const printContent = receiptRef.current.outerHTML
  const printWindow = window.open('', '_blank', 'width=300,height=600')
  
  if (printWindow) {
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt</title>
          <style>
            body { 
              margin: 0; 
              padding: 0; 
              font-family: "Courier New", Courier, monospace;
            }
            @media print {
              @page { margin: 0; size: 80mm auto; }
            }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
    printWindow.close()
  }
}
