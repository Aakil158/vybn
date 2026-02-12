"use server"

import { createClient } from '@/utils/supabase/server'

export interface InventoryMovement {
  id: string
  product_id: string
  variant_id?: string
  branch_id?: string
  movement_type: 'purchase' | 'sale' | 'return' | 'adjustment' | 'transfer'
  quantity_change: number
  reference_type?: string
  reference_id?: string
  notes?: string
  performed_by?: string
  created_at: string
  product?: {
    name: string
    sku: string
  }
  variant?: {
    sku: string
    variant_attributes: Record<string, string>
  }
  branch?: {
    branch_name: string
  }
  user?: {
    full_name: string
  }
}

export interface Inventory {
  id: string
  branch_id: string
  product_id: string
  variant_id?: string
  stock_quantity: number
  low_stock_threshold: number
  updated_at: string
}

export type BranchInventory = Inventory;

export interface StockTransfer {
  id: string
  transfer_number: string
  from_branch_id: string
  to_branch_id: string
  status: 'pending' | 'in_transit' | 'completed' | 'cancelled'
  notes?: string
  initiated_by?: string
  created_at: string
  completed_at?: string
  from_branch?: { branch_name: string }
  to_branch?: { branch_name: string }
  items?: StockTransferItem[]
}

export interface StockTransferItem {
  product_id: string
  variant_id?: string
  quantity: number
  product?: { name: string; sku: string }
  variant?: { sku: string; variant_attributes: Record<string, string> }
}

// ==========================================
// STOCK LEVELS
// ==========================================

export async function getProductStockLevels(options?: {
  search?: string
  lowStockOnly?: boolean
  branchId?: string
  limit?: number
  offset?: number
}) {
  const supabase = await createClient()

  let query = supabase
    .from('products')
    .select(`
      id, name, sku, stock_quantity, low_stock_threshold, has_variants,
      variants:product_variants(id, sku, variant_attributes, stock_quantity, low_stock_threshold)
    `, { count: 'exact' })
    .eq('track_inventory', true)
    .order('name')

  if (options?.search) {
    query = query.or(`name.ilike.%${options.search}%,sku.ilike.%${options.search}%`)
  }

  if (options?.lowStockOnly) {
    query = query.lte('stock_quantity', supabase.rpc('get_low_stock_threshold'))
  }

  if (options?.limit) {
    query = query.limit(options.limit)
  }

  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 20) - 1)
  }

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching stock levels:', error)
    return { data: [], count: 0 }
  }

  // Filter low stock items if needed
  let filteredData = data || []
  if (options?.lowStockOnly) {
    filteredData = filteredData.filter(p => p.stock_quantity <= (p.low_stock_threshold || 10))
  }

  return { data: filteredData, count: count || 0 }
}

export async function getLowStockProducts() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('products')
    .select('id, name, sku, stock_quantity, low_stock_threshold')
    .eq('track_inventory', true)
    .eq('is_active', true)

  if (error) return []

  // Filter where stock_quantity <= low_stock_threshold
  return (data || []).filter(p => p.stock_quantity <= (p.low_stock_threshold || 10))
}

// ==========================================
// STOCK ADJUSTMENTS
// ==========================================

export async function adjustStock(
  productId: string,
  quantityChange: number,
  notes: string,
  variantId?: string,
  performedBy?: string
) {
  const supabase = await createClient()

  // Start transaction by updating product/variant stock
  if (variantId) {
    // Get current stock
    const { data: variant } = await supabase
      .from('product_variants')
      .select('stock_quantity')
      .eq('id', variantId)
      .single()

    if (!variant) throw new Error('Variant not found')

    const newStock = (variant.stock_quantity || 0) + quantityChange
    if (newStock < 0) throw new Error('Stock cannot be negative')

    const { error } = await supabase
      .from('product_variants')
      .update({ stock_quantity: newStock })
      .eq('id', variantId)

    if (error) throw error
  } else {
    // Get current stock
    const { data: product } = await supabase
      .from('products')
      .select('stock_quantity')
      .eq('id', productId)
      .single()

    if (!product) throw new Error('Product not found')

    const newStock = (product.stock_quantity || 0) + quantityChange
    if (newStock < 0) throw new Error('Stock cannot be negative')

    const { error } = await supabase
      .from('products')
      .update({ stock_quantity: newStock })
      .eq('id', productId)

    if (error) throw error
  }

  // Record movement
  const { error: movementError } = await supabase
    .from('inventory_movements')
    .insert({
      product_id: productId,
      variant_id: variantId,
      movement_type: 'adjustment',
      quantity_change: quantityChange,
      notes,
      performed_by: performedBy
    })

  if (movementError) {
    console.error('Failed to record movement:', movementError)
  }

  return true
}

// ==========================================
// INVENTORY MOVEMENTS HISTORY
// ==========================================

export async function getInventoryMovements(options?: {
  productId?: string
  branchId?: string
  movementType?: string
  limit?: number
  offset?: number
}) {
  const supabase = await createClient()

  let query = supabase
    .from('inventory_movements')
    .select(`
      *,
      product:products(name, sku),
      variant:product_variants(sku, variant_attributes),
      branch:branches(branch_name),
      user:users(full_name)
    `, { count: 'exact' })
    .order('created_at', { ascending: false })

  if (options?.productId) {
    query = query.eq('product_id', options.productId)
  }

  if (options?.branchId) {
    query = query.eq('branch_id', options.branchId)
  }

  if (options?.movementType) {
    query = query.eq('movement_type', options.movementType)
  }

  if (options?.limit) {
    query = query.limit(options.limit)
  }

  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 20) - 1)
  }

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching movements:', error)
    return { data: [], count: 0 }
  }

  return { data: data as InventoryMovement[], count: count || 0 }
}

// ==========================================
// STOCK TRANSFERS
// ==========================================

export async function getStockTransfers(options?: {
  status?: string
  limit?: number
  offset?: number
}) {
  const supabase = await createClient()

  let query = supabase
    .from('stock_transfers')
    .select(`
      *,
      from_branch:branches!from_branch_id(branch_name),
      to_branch:branches!to_branch_id(branch_name)
    `, { count: 'exact' })
    .order('created_at', { ascending: false })

  if (options?.status) {
    query = query.eq('status', options.status)
  }

  if (options?.limit) {
    query = query.limit(options.limit)
  }

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching transfers:', error)
    return { data: [], count: 0 }
  }

  return { data: data as StockTransfer[], count: count || 0 }
}

export async function createStockTransfer(
  fromBranchId: string,
  toBranchId: string,
  items: { productId: string; variantId?: string; quantity: number }[],
  notes?: string,
  initiatedBy?: string
) {
  const supabase = await createClient()

  // Format items for JSONB
  const transferItems = items.map(item => ({
    product_id: item.productId,
    variant_id: item.variantId,
    quantity: item.quantity
  }))

  // Create transfer with items
  const { data: transfer, error } = await supabase
    .from('stock_transfers')
    .insert({
      from_branch_id: fromBranchId,
      to_branch_id: toBranchId,
      status: 'pending',
      items: transferItems,
      notes,
      initiated_by: initiatedBy
    })
    .select()
    .single()

  if (error) throw error

  return transfer
}

export async function updateTransferStatus(
  transferId: string,
  status: 'in_transit' | 'completed' | 'cancelled'
) {
  const supabase = await createClient()

  const updateData: any = { status }
  if (status === 'completed') {
    updateData.completed_at = new Date().toISOString()
  }

  const { error } = await supabase
    .from('stock_transfers')
    .update(updateData)
    .eq('id', transferId)

  if (error) throw error

  // If completing, update stock levels (this would ideally be a database function)
  if (status === 'completed') {
    // Get transfer items
    const { data: transfer } = await supabase
      .from('stock_transfers')
      .select(`
        from_branch_id,
        to_branch_id,
        items
      `)
      .eq('id', transferId)
      .single()

    if (transfer && transfer.items) {
      // For each item, record movements (simplified - in production use database triggers)
      // items is JSONB array
      const items = transfer.items as any[]

      for (const item of items) {
        // Record outgoing movement from source
        await supabase.from('inventory_movements').insert({
          product_id: item.product_id,
          variant_id: item.variant_id,
          branch_id: transfer.from_branch_id,
          movement_type: 'transfer',
          quantity_change: -item.quantity,
          reference_type: 'stock_transfer',
          reference_id: transferId
        })

        // Record incoming movement to destination
        await supabase.from('inventory_movements').insert({
          product_id: item.product_id,
          variant_id: item.variant_id,
          branch_id: transfer.to_branch_id,
          movement_type: 'transfer',
          quantity_change: item.quantity,
          reference_type: 'stock_transfer',
          reference_id: transferId
        })
      }
    }
  }

  return true
}
