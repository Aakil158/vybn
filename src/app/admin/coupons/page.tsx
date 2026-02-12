"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client' // Client-side for simplicity in Admin
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { format } from 'date-fns'

interface Coupon {
  id: string
  code: string
  discount_type: 'flat' | 'percent'
  value: number
  max_discount?: number // New field
  min_order_value: number
  expiry_at: string
  usage_limit: number
  used_count: number
}

export default function CouponManagementPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const supabase = createClient()

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [type, setType] = useState<'flat' | 'percent'>('flat')
  const [value, setValue] = useState('')
  const [maxDiscount, setMaxDiscount] = useState('') // New field state
  const [minOrder, setMinOrder] = useState('0')
  const [expiry, setExpiry] = useState('')
  const [limit, setLimit] = useState('100')

  useEffect(() => {
    fetchCoupons()
  }, [])

  async function fetchCoupons() {
    const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false })
    if (data) setCoupons(data)
  }

  async function handleSave() {
    const payload = {
      code: code.toUpperCase(),
      discount_type: type,
      value: Number(value),
      max_discount: maxDiscount ? Number(maxDiscount) : null,
      min_order_value: Number(minOrder),
      expiry_at: expiry ? new Date(expiry).toISOString() : null,
      usage_limit: Number(limit)
    }

    let error;

    if (editingId) {
      // Update existing
      const { error: err } = await supabase
        .from('coupons')
        .update(payload)
        .eq('id', editingId)
      error = err
    } else {
      // Create new
      const { error: err } = await supabase
        .from('coupons')
        .insert(payload)
      error = err
    }

    if (!error) {
      fetchCoupons()
      setIsOpen(false)
      resetForm()
    } else {
      alert(error.message)
    }
  }

  function handleEdit(coupon: Coupon) {
    setEditingId(coupon.id)
    setCode(coupon.code)
    setType(coupon.discount_type)
    setValue(coupon.value.toString())
    setMaxDiscount(coupon.max_discount ? coupon.max_discount.toString() : '')
    setMinOrder(coupon.min_order_value.toString())
    // Format date for input type="date" (YYYY-MM-DD)
    setExpiry(coupon.expiry_at ? format(new Date(coupon.expiry_at), 'yyyy-MM-dd') : '')
    setLimit(coupon.usage_limit.toString())
    setIsOpen(true)
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure?')) return
    await supabase.from('coupons').delete().eq('id', id)
    fetchCoupons()
  }

  function resetForm() {
    setEditingId(null)
    setCode('')
    setType('flat')
    setValue('')
    setMaxDiscount('')
    setMinOrder('0')
    setExpiry('')
    setLimit('100')
  }

  return (
    <div className="container p-8 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black uppercase tracking-widest">Coupons</h1>
        <Dialog open={isOpen} onOpenChange={(open) => {
            setIsOpen(open)
            if (!open) resetForm()
        }}>
          <DialogTrigger asChild>
            <Button onClick={() => setIsOpen(true)}>Create Coupon</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Coupon' : 'New Coupon'}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Code</Label>
                  <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="SUMMER25" />
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                   <Select value={type} onValueChange={(v) => setType(v as 'flat' | 'percent')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="flat">Flat Amount (₹)</SelectItem>
                      <SelectItem value="percent">Percentage (%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                  <Label>Value</Label>
                  <Input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="100" />
                </div>
                 <div className="space-y-2">
                  <Label>Min Order Value</Label>
                  <Input type="number" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} placeholder="500" />
                </div>
              </div>
              
              {type === 'percent' && (
                  <div className="space-y-2">
                    <Label>Max Discount Amount (₹)</Label>
                    <Input 
                        type="number" 
                        value={maxDiscount} 
                        onChange={(e) => setMaxDiscount(e.target.value)} 
                        placeholder="Optional (e.g. 500)" 
                    />
                    <p className="text-[10px] text-muted-foreground">Maximum amount that can be discounted</p>
                  </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                  <Label>Expiry Date</Label>
                  <Input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
                </div>
                 <div className="space-y-2">
                  <Label>Usage Limit</Label>
                  <Input type="number" value={limit} onChange={(e) => setLimit(e.target.value)} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleSave}>{editingId ? 'Save Changes' : 'Create Coupon'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Min Order</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.map((coupon) => (
                <TableRow key={coupon.id}>
                  <TableCell className="font-bold font-mono">{coupon.code}</TableCell>
                  <TableCell>
                    {coupon.discount_type === 'flat' ? `₹${coupon.value}` : `${coupon.value}%`} OFF
                  </TableCell>
                  <TableCell>₹{coupon.min_order_value}</TableCell>
                  <TableCell>{coupon.expiry_at ? format(new Date(coupon.expiry_at), 'dd MMM yyyy') : 'No Expiry'}</TableCell>
                  <TableCell>{coupon.used_count} / {coupon.usage_limit}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Link href={`/admin/coupons/${coupon.id}`}>
                        <Button variant="outline" size="sm">
                           View
                        </Button>
                    </Link>
                    <Button variant="outline" size="sm" onClick={() => handleEdit(coupon)}>
                      Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDelete(coupon.id)}>
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {coupons.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No coupons found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
