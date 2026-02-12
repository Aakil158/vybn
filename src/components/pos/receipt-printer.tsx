import { PosCartItem } from '@/lib/store/pos-cart'
import { format } from 'date-fns'

interface ReceiptProps {
  items: PosCartItem[]
  total: number
  orderId: string
  date: Date
}

export function ReceiptPrinter({ items, total, orderId, date }: ReceiptProps) {
  return (
    <div className="hidden print:block print:w-[80mm] print:p-2 text-black font-mono text-[10px]">
      <div className="text-center mb-4">
        <h1 className="font-bold text-lg">VYBN</h1>
        <p>Luxury Streetwear</p>
        <p>www.vybn.com</p>
      </div>

      <div className="mb-2 border-b border-black pb-2">
        <p>Order: {orderId}</p>
        <p>Date: {format(date, 'dd/MM/yyyy HH:mm')}</p>
      </div>

      <div className="mb-2">
        <table className="w-full text-left">
          <thead>
            <tr>
              <th className="w-[50%]">Item</th>
              <th className="text-right">Qty</th>
              <th className="text-right">Amt</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td className="truncate pr-1">{item.name}</td>
                <td className="text-right">{item.quantity}</td>
                <td className="text-right">{(item.price * item.quantity).toFixed(0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-black pt-2 mb-4">
        <div className="flex justify-between font-bold text-sm">
          <span>Total</span>
          <span>₹{total.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between text-[10px]">
          <span>Tax (Inc.)</span>
          <span>₹{(total * 0.12).toFixed(0)}</span>
        </div>
      </div>

      <div className="text-center text-[8px] pt-4 border-t border-dashed border-black">
        <p>No Returns on Sale Items.</p>
        <p>Exchange within 7 days with tag.</p>
        <p className="mt-2 font-bold">THANK YOU FOR VIBING WITH US</p>
      </div>
    </div>
  )
}
