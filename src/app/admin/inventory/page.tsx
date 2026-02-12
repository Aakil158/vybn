"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Package, AlertTriangle, ArrowUpDown, Plus, Minus, History, Box, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { DataTable } from '@/components/ui/data-table'
import { createColumns } from '@/components/admin/inventory/columns'

interface Product {
  id: string
  name: string
  sku: string
  stock_quantity: number
  low_stock_threshold: number
  has_variants: boolean
  variants: {
    id: string
    sku: string
    variant_attributes: Record<string, string>
    stock_quantity: number
    low_stock_threshold: number
  }[]
}

interface Movement {
  id: string
  product_id: string
  variant_id?: string
  movement_type: string
  quantity_change: number
  notes?: string
  created_at: string
  product?: { name: string; sku: string }
  variant?: { sku: string; variant_attributes: Record<string, string> }
  user?: { full_name: string }
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [movements, setMovements] = useState<Movement[]>([])
  const [lowStockCount, setLowStockCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [adjustDialogOpen, setAdjustDialogOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedVariant, setSelectedVariant] = useState<any>(null)
  const [adjustType, setAdjustType] = useState<'add' | 'remove'>('add')
  const [adjustQty, setAdjustQty] = useState(1)
  const [adjustNotes, setAdjustNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    
    // Fetch products with stock info
    const { data: productsData } = await supabase
      .from('products')
      .select(`
        id, name, sku, stock_quantity, low_stock_threshold, has_variants,
        variants:product_variants(id, sku, variant_attributes, stock_quantity, low_stock_threshold)
      `)
      .eq('track_inventory', true)
      .eq('is_active', true)
      .order('name')
    
    // Fetch recent movements
    const { data: movementsData } = await supabase
      .from('inventory_movements')
      .select(`
        *,
        product:products(name, sku),
        variant:product_variants(sku, variant_attributes),
        user:users(full_name)
      `)
      .order('created_at', { ascending: false })
      .limit(50)
    
    const prods = productsData || []
    setProducts(prods)
    setMovements(movementsData || [])
    
    // Count low stock
    const lowStock = prods.filter(p => p.stock_quantity <= (p.low_stock_threshold || 10)).length
    setLowStockCount(lowStock)
    
    setLoading(false)
  }

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase())
  )

  const lowStockProducts = filteredProducts.filter(p => 
    p.stock_quantity <= (p.low_stock_threshold || 10)
  )

  function openAdjustDialog(product: Product, variant?: any) {
    setSelectedProduct(product)
    setSelectedVariant(variant || null)
    setAdjustType('add')
    setAdjustQty(1)
    setAdjustNotes('')
    setAdjustDialogOpen(true)
  }

  async function handleAdjust() {
    if (!selectedProduct || adjustQty <= 0) return
    
    setSaving(true)
    try {
      const quantityChange = adjustType === 'add' ? adjustQty : -adjustQty
      
      // Check if removing would make stock negative
      const currentStock = selectedVariant 
        ? selectedVariant.stock_quantity 
        : selectedProduct.stock_quantity
      
      if (currentStock + quantityChange < 0) {
        toast.error('Cannot reduce stock below zero')
        setSaving(false)
        return
      }
      
      // Update stock
      if (selectedVariant) {
        const { error } = await supabase
          .from('product_variants')
          .update({ stock_quantity: currentStock + quantityChange })
          .eq('id', selectedVariant.id)
        
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('products')
          .update({ stock_quantity: currentStock + quantityChange })
          .eq('id', selectedProduct.id)
        
        if (error) throw error
      }
      
      // Record movement
      await supabase.from('inventory_movements').insert({
        product_id: selectedProduct.id,
        variant_id: selectedVariant?.id,
        movement_type: 'adjustment',
        quantity_change: quantityChange,
        notes: adjustNotes
      })
      
      toast.success('Stock adjusted successfully')
      setAdjustDialogOpen(false)
      fetchData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to adjust stock')
    } finally {
      setSaving(false)
    }
  }

  function getMovementBadge(type: string, change: number) {
    const colors: Record<string, string> = {
      purchase: 'bg-green-100 text-green-800',
      sale: 'bg-blue-100 text-blue-800',
      return: 'bg-yellow-100 text-yellow-800',
      adjustment: 'bg-purple-100 text-purple-800',
      transfer: 'bg-orange-100 text-orange-800'
    }
    return (
      <span className="flex items-center gap-1">
        <Badge className={colors[type] || 'bg-gray-100 text-gray-800'}>{type}</Badge>
        <span className={change > 0 ? 'text-green-600' : 'text-red-600'}>
          {change > 0 ? '+' : ''}{change}
        </span>
      </span>
    )
  }

  return (
    <div className="container p-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-widest">Inventory</h1>
          <p className="text-muted-foreground">Track stock levels and manage inventory.</p>
        </div>
        <Link href="/admin/inventory/transfers">
          <Button variant="outline">
            <ArrowUpDown className="mr-2 h-4 w-4" /> Stock Transfers
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
          </CardContent>
        </Card>
        <Card className={lowStockCount > 0 ? 'border-orange-300' : ''}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className={`h-4 w-4 ${lowStockCount > 0 ? 'text-orange-500' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${lowStockCount > 0 ? 'text-orange-500' : ''}`}>
              {lowStockCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Recent Adjustments</CardTitle>
            <History className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {movements.filter(m => m.movement_type === 'adjustment').length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="all">All Products</TabsTrigger>
            <TabsTrigger value="low" className="relative">
              Low Stock
              {lowStockCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-xs bg-orange-500 text-white rounded-full">
                  {lowStockCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="history">Movement History</TabsTrigger>
          </TabsList>
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
        </div>

        {/* All Products Tab */}
        <TabsContent value="all">
          <DataTable 
             columns={createColumns(openAdjustDialog)} 
             data={products.map(p => ({
                 id: p.id,
                 name: p.name,
                 sku: p.sku,
                 stock_quantity: p.stock_quantity,
                 low_stock_threshold: p.low_stock_threshold || 10,
                 is_variant: false,
                 is_active: true, // Assuming active if in list
                 original_product: p,
                 subRows: p.has_variants ? p.variants?.map(v => ({
                     id: v.id,
                     name: Object.entries(v.variant_attributes || {}).map(([k, val]) => `${k}: ${val}`).join(', '),
                     sku: v.sku,
                     stock_quantity: v.stock_quantity,
                     low_stock_threshold: v.low_stock_threshold || 10,
                     is_variant: true,
                     is_active: true,
                     original_product: p,
                     original_variant: v
                 })) : undefined
             }))} 
             searchKey="name" 
             showSearch={false}
          />
        </TabsContent>

        {/* Low Stock Tab */}
        <TabsContent value="low">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Low Stock Alert
              </CardTitle>
              <CardDescription>Products that need restocking</CardDescription>
            </CardHeader>
            <CardContent>
              {lowStockProducts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  All products are well-stocked 🎉
                </div>
              ) : (
                <div className="space-y-3">
                  {lowStockProducts.map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-muted-foreground">SKU: {product.sku || 'N/A'}</div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-2xl font-bold text-orange-500">{product.stock_quantity}</div>
                          <div className="text-xs text-muted-foreground">/ {product.low_stock_threshold || 10} min</div>
                        </div>
                        <Button size="sm" onClick={() => openAdjustDialog(product)}>
                          <Plus className="h-3.5 w-3.5 mr-1" /> Restock
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Movement History</CardTitle>
              <CardDescription>Recent inventory changes</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        No movements recorded yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    movements.map((movement) => (
                      <TableRow key={movement.id}>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(movement.created_at), 'dd MMM yyyy, HH:mm')}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{movement.product?.name}</div>
                          {movement.variant && (
                            <div className="text-xs text-muted-foreground">
                              {Object.values(movement.variant.variant_attributes || {}).join(', ')}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>{getMovementBadge(movement.movement_type, movement.quantity_change)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                          {movement.notes || '—'}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Adjust Stock Dialog */}
      <Dialog open={adjustDialogOpen} onOpenChange={setAdjustDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust Stock</DialogTitle>
            <DialogDescription>
              {selectedProduct?.name}
              {selectedVariant && ` - ${Object.values(selectedVariant.variant_attributes || {}).join(', ')}`}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="flex items-center justify-center gap-4">
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Current Stock</div>
                <div className="text-3xl font-bold">
                  {selectedVariant?.stock_quantity ?? selectedProduct?.stock_quantity ?? 0}
                </div>
              </div>
              <div className="text-2xl text-muted-foreground">→</div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground">New Stock</div>
                <div className={`text-3xl font-bold ${
                  adjustType === 'add' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {Math.max(0, (selectedVariant?.stock_quantity ?? selectedProduct?.stock_quantity ?? 0) + 
                    (adjustType === 'add' ? adjustQty : -adjustQty))}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button 
                variant={adjustType === 'add' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setAdjustType('add')}
              >
                <Plus className="h-4 w-4 mr-1" /> Add Stock
              </Button>
              <Button 
                variant={adjustType === 'remove' ? 'default' : 'outline'}
                className="flex-1"
                onClick={() => setAdjustType('remove')}
              >
                <Minus className="h-4 w-4 mr-1" /> Remove Stock
              </Button>
            </div>

            <div className="space-y-2">
              <Label>Quantity</Label>
              <Input 
                type="number"
                min={1}
                value={adjustQty}
                onChange={(e) => setAdjustQty(parseInt(e.target.value) || 0)}
              />
            </div>

            <div className="space-y-2">
              <Label>Note (Optional)</Label>
              <Textarea 
                value={adjustNotes}
                onChange={(e) => setAdjustNotes(e.target.value)}
                placeholder="Reason for adjustment..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjustDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAdjust} disabled={saving || adjustQty <= 0}>
              {saving ? 'Saving...' : 'Confirm Adjustment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
