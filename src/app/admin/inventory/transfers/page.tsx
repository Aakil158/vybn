"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { ArrowRight, Plus, Package, CheckCircle, XCircle, Truck, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { format } from 'date-fns'
import Link from 'next/link'

interface Branch {
  id: string
  branch_name: string
  branch_code: string
  is_active: boolean
}

interface Product {
  id: string
  name: string
  sku: string
  stock_quantity: number
}

interface Transfer {
  id: string
  transfer_number: string
  status: string
  notes?: string
  created_at: string
  completed_at?: string
  from_branch?: { branch_name: string }
  to_branch?: { branch_name: string }
  items?: {
    quantity: number
    product?: { name: string; sku: string }
  }[]
}

export default function StockTransfersPage() {
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  // Form state
  const [fromBranch, setFromBranch] = useState('')
  const [toBranch, setToBranch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [notes, setNotes] = useState('')
  const [transferItems, setTransferItems] = useState<{ productId: string; name: string; quantity: number }[]>([])

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    
    // Fetch transfers
    const { data: transfersData } = await supabase
      .from('stock_transfers')
      .select(`
        *,
        from_branch:branches!from_branch_id(branch_name),
        to_branch:branches!to_branch_id(branch_name),
        items:stock_transfer_items(
          quantity,
          product:products(name, sku)
        )
      `)
      .order('created_at', { ascending: false })
      .limit(50)
    
    // Fetch branches
    const { data: branchesData } = await supabase
      .from('branches')
      .select('id, branch_name, branch_code, is_active')
      .eq('is_active', true)
      .order('branch_name')
    
    // Fetch products
    const { data: productsData } = await supabase
      .from('products')
      .select('id, name, sku, stock_quantity')
      .eq('is_active', true)
      .eq('track_inventory', true)
      .order('name')
    
    setTransfers(transfersData || [])
    setBranches(branchesData || [])
    setProducts(productsData || [])
    setLoading(false)
  }

  function resetForm() {
    setFromBranch('')
    setToBranch('')
    setSelectedProduct('')
    setQuantity(1)
    setNotes('')
    setTransferItems([])
  }

  function addItem() {
    if (!selectedProduct || quantity <= 0) return
    
    const product = products.find(p => p.id === selectedProduct)
    if (!product) return
    
    // Check if already added
    if (transferItems.some(i => i.productId === selectedProduct)) {
      toast.error('Product already added')
      return
    }
    
    setTransferItems([...transferItems, { productId: product.id, name: product.name, quantity }])
    setSelectedProduct('')
    setQuantity(1)
  }

  function removeItem(productId: string) {
    setTransferItems(transferItems.filter(i => i.productId !== productId))
  }

  async function handleCreateTransfer() {
    if (!fromBranch || !toBranch || transferItems.length === 0) {
      toast.error('Please select branches and add items')
      return
    }
    
    if (fromBranch === toBranch) {
      toast.error('Source and destination must be different')
      return
    }
    
    setSaving(true)
    try {
      // Create transfer
      const { data: transfer, error } = await supabase
        .from('stock_transfers')
        .insert({
          from_branch_id: fromBranch,
          to_branch_id: toBranch,
          status: 'pending',
          notes
        })
        .select()
        .single()
      
      if (error) throw error
      
      // Create transfer items
      const items = transferItems.map(item => ({
        transfer_id: transfer.id,
        product_id: item.productId,
        quantity: item.quantity
      }))
      
      const { error: itemsError } = await supabase
        .from('stock_transfer_items')
        .insert(items)
      
      if (itemsError) throw itemsError
      
      toast.success('Transfer created successfully')
      setDialogOpen(false)
      resetForm()
      fetchData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to create transfer')
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(transferId: string, newStatus: string) {
    const { error } = await supabase
      .from('stock_transfers')
      .update({ 
        status: newStatus,
        completed_at: newStatus === 'completed' ? new Date().toISOString() : null
      })
      .eq('id', transferId)
    
    if (error) {
      toast.error('Failed to update status')
    } else {
      toast.success(`Transfer marked as ${newStatus}`)
      fetchData()
    }
  }

  function getStatusBadge(status: string) {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
      case 'in_transit':
        return <Badge className="bg-blue-100 text-blue-800"><Truck className="h-3 w-3 mr-1" />In Transit</Badge>
      case 'completed':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 mr-1" />Cancelled</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="container p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-widest">Stock Transfers</h1>
          <p className="text-muted-foreground">Move inventory between branches.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/inventory">
            <Button variant="outline">← Back to Inventory</Button>
          </Link>
          <Button onClick={() => { resetForm(); setDialogOpen(true); }}>
            <Plus className="mr-2 h-4 w-4" /> New Transfer
          </Button>
        </div>
      </div>

      {branches.length < 2 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">No Branches Available</h3>
            <p className="text-muted-foreground mb-4">
              You need at least 2 active branches to create stock transfers.
            </p>
            <Link href="/admin/branches">
              <Button>Manage Branches</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Transfer History</CardTitle>
            <CardDescription>View and manage stock transfers between branches</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transfer #</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">Loading...</TableCell>
                  </TableRow>
                ) : transfers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No transfers yet. Create your first transfer.
                    </TableCell>
                  </TableRow>
                ) : (
                  transfers.map((transfer) => (
                    <TableRow key={transfer.id}>
                      <TableCell className="font-mono font-bold">{transfer.transfer_number}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{transfer.from_branch?.branch_name}</span>
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{transfer.to_branch?.branch_name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {transfer.items?.slice(0, 2).map((item, i) => (
                            <span key={i}>
                              {item.product?.name} ({item.quantity})
                              {i < Math.min((transfer.items?.length || 0) - 1, 1) && ', '}
                            </span>
                          ))}
                          {(transfer.items?.length || 0) > 2 && (
                            <span className="text-muted-foreground"> +{(transfer.items?.length || 0) - 2} more</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(transfer.status)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(transfer.created_at), 'dd MMM yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        {transfer.status === 'pending' && (
                          <>
                            <Button size="sm" variant="outline" className="mr-1" onClick={() => updateStatus(transfer.id, 'in_transit')}>
                              Ship
                            </Button>
                            <Button size="sm" variant="ghost" className="text-destructive" onClick={() => updateStatus(transfer.id, 'cancelled')}>
                              Cancel
                            </Button>
                          </>
                        )}
                        {transfer.status === 'in_transit' && (
                          <Button size="sm" onClick={() => updateStatus(transfer.id, 'completed')}>
                            Mark Complete
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Create Transfer Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Stock Transfer</DialogTitle>
            <DialogDescription>Move products between branches</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>From Branch</Label>
                <Select value={fromBranch} onValueChange={setFromBranch}>
                  <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                  <SelectContent>
                    {branches.map(b => (
                      <SelectItem key={b.id} value={b.id}>{b.branch_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>To Branch</Label>
                <Select value={toBranch} onValueChange={setToBranch}>
                  <SelectTrigger><SelectValue placeholder="Select destination" /></SelectTrigger>
                  <SelectContent>
                    {branches.filter(b => b.id !== fromBranch).map(b => (
                      <SelectItem key={b.id} value={b.id}>{b.branch_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t pt-4">
              <Label className="mb-2 block">Add Products</Label>
              <div className="flex gap-2">
                <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                  <SelectTrigger className="flex-1"><SelectValue placeholder="Select product" /></SelectTrigger>
                  <SelectContent>
                    {products.map(p => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} (Stock: {p.stock_quantity})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input 
                  type="number" 
                  min={1} 
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="w-20"
                />
                <Button type="button" onClick={addItem}>Add</Button>
              </div>
            </div>

            {transferItems.length > 0 && (
              <div className="space-y-2">
                <Label>Items to Transfer</Label>
                <div className="border rounded-lg divide-y">
                  {transferItems.map(item => (
                    <div key={item.productId} className="flex items-center justify-between p-2">
                      <span>{item.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{item.quantity} units</Badge>
                        <Button size="sm" variant="ghost" className="text-destructive h-7 w-7 p-0" onClick={() => removeItem(item.productId)}>
                          ×
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Notes (Optional)</Label>
              <Textarea 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Reason for transfer..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateTransfer} disabled={saving || transferItems.length === 0}>
              {saving ? 'Creating...' : 'Create Transfer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
