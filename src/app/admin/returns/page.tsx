"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { AlertTriangle, Clock, CheckCircle, XCircle, DollarSign } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { DataTable } from "@/components/ui/data-table"
import { createColumns } from "@/components/admin/returns/columns"
import { Return } from '@/lib/services/returns'

export default function AdminReturnsPage() {
  const [returns, setReturns] = useState<Return[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [selectedReturn, setSelectedReturn] = useState<Return | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [actionOpen, setActionOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  // Action form
  const [action, setAction] = useState<'approve' | 'reject' | 'refund'>('approve')
  const [refundAmount, setRefundAmount] = useState(0)
  const [refundMethod, setRefundMethod] = useState('wallet')
  const [adminNotes, setAdminNotes] = useState('')

  useEffect(() => {
    fetchReturns()
  }, [filter])

  async function fetchReturns() {
    setLoading(true)
    
    let query = supabase
      .from('returns')
      .select(`
        *,
        order:orders(order_number, total_amount),
        user:users(full_name, email),
        items:return_items(
          quantity, condition,
          order_item:order_items(
            unit_price,
            product:products(name, sku)
          )
        )
      `)
      .order('created_at', { ascending: false })
    
    if (filter !== 'all') {
      query = query.eq('status', filter)
    }
    
    const { data, error } = await query
    
    if (error) {
      toast.error('Failed to fetch returns')
    } else {
      setReturns(data || [])
    }
    setLoading(false)
  }

  function openDetail(ret: Return) {
    setSelectedReturn(ret)
    setDetailOpen(true)
  }

  function openAction(ret: Return, initialAction: 'approve' | 'reject' | 'refund') {
    setSelectedReturn(ret)
    setAction(initialAction)
    setAdminNotes('')
    
    // Calculate refund amount from items
    const totalRefund = ret.items?.reduce((sum, item) => {
      return sum + (item.order_item?.unit_price || 0) * item.quantity
    }, 0) || 0
    setRefundAmount(totalRefund)
    
    setActionOpen(true)
  }

  async function handleAction() {
    if (!selectedReturn) return
    
    setSaving(true)
    try {
      let status = ''
      const updateData: any = { admin_notes: adminNotes }
      
      switch (action) {
        case 'approve':
          status = 'approved'
          break
        case 'reject':
          status = 'rejected'
          break
        case 'refund':
          status = 'refunded'
          updateData.refund_amount = refundAmount
          updateData.refund_method = refundMethod
          
          // If wallet refund, credit the user
          if (refundMethod === 'wallet') {
            // Get user
            const { data: ret } = await supabase
              .from('returns')
              .select('user_id')
              .eq('id', selectedReturn.id)
              .single()
            
            if (ret) {
              // Get current wallet balance
              const { data: user } = await supabase
                .from('users')
                .select('wallet_balance')
                .eq('id', ret.user_id)
                .single()
              
              // Update wallet balance
              await supabase
                .from('users')
                .update({ wallet_balance: (user?.wallet_balance || 0) + refundAmount })
                .eq('id', ret.user_id)
              
              // Record wallet transaction
              await supabase.from('wallet_transactions').insert({
                user_id: ret.user_id,
                type: 'credit',
                amount: refundAmount,
                description: `Refund for return ${selectedReturn.return_number}`,
                reference_type: 'return',
                reference_id: selectedReturn.id
              })
            }
          }
          break
      }
      
      updateData.status = status
      
      const { error } = await supabase
        .from('returns')
        .update(updateData)
        .eq('id', selectedReturn.id)
      
      if (error) throw error
      
      toast.success(`Return ${status}`)
      setActionOpen(false)
      fetchReturns()
    } catch (error: any) {
      toast.error(error.message || 'Failed to process return')
    } finally {
      setSaving(false)
    }
  }

  function getStatusBadge(status: string) {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
      case 'approved':
        return <Badge className="bg-blue-100 text-blue-800"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>
      case 'refunded':
        return <Badge className="bg-green-100 text-green-800"><DollarSign className="h-3 w-3 mr-1" />Refunded</Badge>
      case 'completed':
        return <Badge className="bg-gray-100 text-gray-800">Completed</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const pendingCount = returns.filter(r => r.status === 'pending').length

  return (
    <div className="container p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-widest">Returns</h1>
          <p className="text-muted-foreground">Manage return requests and process refunds.</p>
        </div>
        {pendingCount > 0 && (
          <Badge className="bg-yellow-100 text-yellow-800 text-sm px-3 py-1">
            <AlertTriangle className="h-4 w-4 mr-1" /> {pendingCount} pending
          </Badge>
        )}
      </div>

      <Tabs defaultValue="all" onValueChange={setFilter}>
        <TabsList className="mb-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending" className="relative">
            Pending
            {pendingCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-xs bg-yellow-500 text-white rounded-full">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="refunded">Refunded</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>

        <DataTable 
          columns={createColumns(openDetail, openAction)} 
          data={returns} 
          searchKey="user_full_name" 
        />
      </Tabs>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Return {selectedReturn?.return_number}</DialogTitle>
            <DialogDescription>Order: {selectedReturn?.order?.order_number}</DialogDescription>
          </DialogHeader>
          {selectedReturn && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-muted-foreground">Customer</Label>
                  <p className="font-medium">{selectedReturn.user?.full_name}</p>
                  <p className="text-muted-foreground">{selectedReturn.user?.email}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p>{getStatusBadge(selectedReturn.status)}</p>
                </div>
              </div>

              <div>
                <Label className="text-muted-foreground">Reason</Label>
                <p className="mt-1">{selectedReturn.reason}</p>
              </div>

              <div>
                <Label className="text-muted-foreground">Items</Label>
                <div className="mt-2 border rounded-lg divide-y">
                  {selectedReturn.items?.map((item, i) => (
                    <div key={i} className="p-3">
                      <div className="font-medium">{item.order_item?.product?.name}</div>
                      <div className="text-sm text-muted-foreground flex justify-between mt-1">
                        <span>Qty: {item.quantity}</span>
                        <span>₹{(item.order_item?.unit_price || 0) * item.quantity}</span>
                      </div>
                      {item.condition && <div className="text-xs text-muted-foreground mt-1">Condition: {item.condition}</div>}
                      {item.reason && <div className="text-xs text-muted-foreground">Reason: {item.reason}</div>}
                    </div>
                  ))}
                </div>
              </div>

              {selectedReturn.refund_amount && (
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span>Refund Amount:</span>
                    <span className="font-bold text-green-600">₹{selectedReturn.refund_amount}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Method: {selectedReturn.refund_method}
                  </div>
                </div>
              )}

              {selectedReturn.admin_notes && (
                <div>
                  <Label className="text-muted-foreground">Admin Notes</Label>
                  <p className="mt-1 text-sm">{selectedReturn.admin_notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Action Dialog */}
      <Dialog open={actionOpen} onOpenChange={setActionOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {action === 'approve' && 'Approve Return'}
              {action === 'reject' && 'Reject Return'}
              {action === 'refund' && 'Process Refund'}
            </DialogTitle>
            <DialogDescription>Return {selectedReturn?.return_number}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {action === 'refund' && (
              <>
                <div className="space-y-2">
                  <Label>Refund Amount (₹)</Label>
                  <Input 
                    type="number"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Refund Method</Label>
                  <Select value={refundMethod} onValueChange={setRefundMethod}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="wallet">Credit to Wallet</SelectItem>
                      <SelectItem value="original">Refund to Original Payment</SelectItem>
                      <SelectItem value="store_credit">Store Credit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label>Notes {action !== 'refund' && '(Optional)'}</Label>
              <Textarea 
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder={action === 'reject' ? 'Reason for rejection...' : 'Internal notes...'}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionOpen(false)}>Cancel</Button>
            <Button 
              onClick={handleAction} 
              disabled={saving}
              variant={action === 'reject' ? 'destructive' : 'default'}
            >
              {saving ? 'Processing...' : (
                action === 'approve' ? 'Approve' :
                action === 'reject' ? 'Reject' :
                'Process Refund'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
