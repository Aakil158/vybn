"use client"

import { useState } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { updateOrderStatus } from '@/lib/actions/admin-orders'
import { Loader2 } from 'lucide-react'

interface OrderStatusSelectorProps {
  orderId: string
  currentStatus: string
}

const STATUS_OPTIONS = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
  'refunded'
]

export function OrderStatusSelector({ orderId, currentStatus }: OrderStatusSelectorProps) {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(currentStatus)

  const handleStatusChange = async (value: string) => {
    setLoading(true)
    try {
      await updateOrderStatus(orderId, value)
      setStatus(value)
    } catch (error) {
      alert('Failed to update status')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Select 
        defaultValue={status} 
        onValueChange={handleStatusChange} 
        disabled={loading}
      >
        <SelectTrigger className="w-[180px] capitalize">
           {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
           <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((opt) => (
            <SelectItem key={opt} value={opt} className="capitalize py-3 cursor-pointer">
              {opt.replace(/_/g, ' ')}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
