'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// ==========================================
// POS ACTIONS
// ==========================================

// ==========================================
// SHIFT MANAGEMENT
// ==========================================

export interface ShiftData {
  branchId: string
  counterId: string
  sellerId: string
  openingCash: number
}

export async function openShift(data: ShiftData) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    // Check if there's already an open shift for this seller
    const { data: existingShift } = await supabase
      .from('pos_shifts')
      .select('id')
      .eq('seller_id', data.sellerId)
      .eq('status', 'open')
      .single()

    if (existingShift) {
      return { success: false, error: 'You already have an open shift. Please close it first.' }
    }

    // Create new shift
    const { data: shift, error } = await supabase
      .from('pos_shifts')
      .insert({
        branch_id: data.branchId,
        counter_id: data.counterId,
        seller_id: data.sellerId,
        shift_start: new Date().toISOString(),
        opening_cash: data.openingCash,
        status: 'open',
        total_sales: 0,
        total_orders: 0,
        payment_breakdown: {}
      })
      .select()
      .single()

    if (error) {
      console.error('Failed to open shift:', error)
      return { success: false, error: 'Failed to open shift' }
    }

    return { success: true, shiftId: shift.id }

  } catch (error) {
    console.error('Open shift error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

export interface CloseShiftData {
  shiftId: string
  closingCash: number
  notes?: string
}

export async function closeShift(data: CloseShiftData) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    // Get shift details
    const { data: shift, error: shiftError } = await supabase
      .from('pos_shifts')
      .select('*')
      .eq('id', data.shiftId)
      .eq('status', 'open')
      .single()

    if (shiftError || !shift) {
      return { success: false, error: 'Shift not found or already closed' }
    }

    // Calculate expected cash (for internal logic/verification if needed, though schema removed expected_cash column)
    const cashSales = shift.payment_breakdown?.cash || 0
    const expectedCash = (shift.opening_cash || 0) + cashSales

    // Update shift - only storing closing_cash as per new schema
    const { error: updateError } = await supabase
      .from('pos_shifts')
      .update({
        shift_end: new Date().toISOString(),
        closing_cash: data.closingCash,
        notes: data.notes,
        status: 'closed'
      })
      .eq('id', data.shiftId)

    if (updateError) {
      return { success: false, error: 'Failed to close shift' }
    }

    return {
      success: true,
      summary: {
        openingCash: shift.opening_cash,
        totalSales: shift.total_sales,
        totalOrders: shift.total_orders,
        cashSales,
        expectedCash,
        closingCash: data.closingCash,
        difference: data.closingCash - expectedCash, // Calculated on the fly for UI if needed
        paymentBreakdown: shift.payment_breakdown
      }
    }

  } catch (error) {
    console.error('Close shift error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

export async function getCurrentShift(sellerId: string) {
  try {
    const supabase = await createClient()

    const { data: shift, error } = await supabase
      .from('pos_shifts')
      .select(`
        *,
        branch:branches(branch_name, branch_code),
        counter:counters(counter_number, counter_name)
      `)
      .eq('seller_id', sellerId)
      .eq('status', 'open')
      .single()

    if (error || !shift) {
      return null
    }

    return shift

  } catch (error) {
    console.error('Get current shift error:', error)
    return null
  }
}

// ==========================================
// POS ORDER CREATION
// ==========================================

export interface POSOrderItem {
  productId: string
  variantId?: string | null
  name: string
  sku?: string
  quantity: number
  unitPrice: number
  taxRate?: number
}

export interface POSOrderData {
  shiftId: string
  customerId?: string
  customerName?: string
  customerPhone?: string
  items: POSOrderItem[]
  paymentMethod: 'cash' | 'card' | 'upi'
  amountTendered?: number
  discountAmount?: number
  couponCode?: string
  orderNotes?: string
  paperBagCharges?: number
}

export async function createPOSOrder(data: POSOrderData) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: 'Unauthorized' }
    }

    // Get shift details
    const { data: shift, error: shiftError } = await supabase
      .from('pos_shifts')
      .select('branch_id, counter_id, seller_id')
      .eq('id', data.shiftId)
      .eq('status', 'open')
      .single()

    if (shiftError || !shift) {
      return { success: false, error: 'No active shift found' }
    }

    // Validate stock for all items
    for (const item of data.items) {
      const { data: stockData, error: stockError } = item.variantId
        ? await supabase.from('product_variants').select('stock_quantity').eq('id', item.variantId).single()
        : await supabase.from('products').select('stock_quantity').eq('id', item.productId).single()

      if (stockError || !stockData || stockData.stock_quantity < item.quantity) {
        return { success: false, error: `Insufficient stock for ${item.name}` }
      }
    }

    // Calculate totals
    let subtotal = 0
    let taxAmount = 0

    const orderItems = data.items.map(item => {
      const itemSubtotal = item.unitPrice * item.quantity
      const itemTax = (itemSubtotal * (item.taxRate || 0)) / 100
      subtotal += itemSubtotal
      taxAmount += itemTax

      return {
        product_id: item.productId,
        variant_id: item.variantId || null,
        product_name: item.name,
        sku: item.sku || null,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        tax_rate: item.taxRate || 0,
        tax_amount: itemTax,
        line_total: itemSubtotal + itemTax
      }
    })

    const discountAmount = data.discountAmount || 0
    const total = subtotal - discountAmount + taxAmount
    const changeReturned = data.paymentMethod === 'cash' && data.amountTendered
      ? data.amountTendered - total
      : 0

    // Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: data.customerId || null,
        customer_name: data.customerName || 'Walk-in Customer',
        customer_phone: data.customerPhone,
        order_source: 'pos',
        branch_id: shift.branch_id,
        counter_id: shift.counter_id,
        seller_id: shift.seller_id,
        order_status: 'delivered', // POS orders are immediately fulfilled
        payment_status: 'paid',
        payment_method: data.paymentMethod,
        subtotal,
        discount_amount: discountAmount,
        coupon_code: data.couponCode,
        tax_amount: taxAmount,
        total_amount: total,
        amount_tendered: data.amountTendered,
        change_returned: changeReturned
      })
      .select()
      .single()

    if (orderError || !order) {
      console.error('POS order creation error:', orderError)
      return { success: false, error: 'Failed to create order' }
    }

    // Insert order items
    const itemsToInsert = orderItems.map(item => ({
      ...item,
      order_id: order.id
    }))

    await supabase.from('order_items').insert(itemsToInsert)

    // Deduct inventory
    for (const item of data.items) {
      try {
        if (item.variantId) {
          await supabase.rpc('decrement_variant_stock', {
            p_variant_id: item.variantId,
            p_quantity: item.quantity
          })
        } else {
          await supabase.rpc('decrement_product_stock', {
            p_product_id: item.productId,
            p_quantity: item.quantity
          })
        }

        // Log inventory movement
        await supabase.from('inventory_movements').insert({
          product_id: item.productId,
          variant_id: item.variantId || null,
          branch_id: shift.branch_id,
          movement_type: 'sale',
          quantity_change: -item.quantity,
          reference_type: 'pos_order',
          reference_id: order.id,
          performed_by: user.id
        })
      } catch (err) {
        console.error('POS inventory deduction error:', err)
      }
    }

    // Update shift totals
    const { data: currentShift } = await supabase
      .from('pos_shifts')
      .select('total_sales, total_orders, payment_breakdown')
      .eq('id', data.shiftId)
      .single()

    if (currentShift) {
      const paymentBreakdown = currentShift.payment_breakdown || {}
      paymentBreakdown[data.paymentMethod] = (paymentBreakdown[data.paymentMethod] || 0) + total

      await supabase
        .from('pos_shifts')
        .update({
          total_sales: (currentShift.total_sales || 0) + total,
          total_orders: (currentShift.total_orders || 0) + 1,
          payment_breakdown: paymentBreakdown
        })
        .eq('id', data.shiftId)
    }

    revalidatePath('/pos')

    return {
      success: true,
      orderId: order.id,
      orderNumber: order.order_number,
      total,
      change: changeReturned
    }

  } catch (error) {
    console.error('Create POS order error:', error)
    return { success: false, error: 'Something went wrong' }
  }
}

// ==========================================
// POS PRODUCT SEARCH
// ==========================================

export async function searchPOSProducts(query: string, branchId?: string) {
  try {
    const supabase = await createClient()

    let productsQuery = supabase
      .from('products')
      .select(`
        id,
        name,
        slug,
        sku,
        barcode,
        selling_price,
        stock_quantity,
        tax_rate,
        has_variants,
        images:product_media(url, is_featured)
      `)
      .eq('is_active', true)
      .or(`name.ilike.%${query}%,sku.ilike.%${query}%,barcode.eq.${query}`)
      .limit(20)

    const { data: products, error } = await productsQuery

    if (error) {
      console.error('POS product search error:', error)
      return []
    }

    // Get variants for products with variants
    const productsWithVariants = products?.filter(p => p.has_variants) || []
    const variantProductIds = productsWithVariants.map(p => p.id)

    let variants: any[] = []
    if (variantProductIds.length > 0) {
      const { data: variantData } = await supabase
        .from('product_variants')
        .select('*')
        .in('product_id', variantProductIds)
        .eq('is_available', true)

      variants = variantData || []
    }

    // Format response
    return products?.map(product => ({
      ...product,
      image: product.images?.find((i: any) => i.is_featured)?.url || product.images?.[0]?.url,
      variants: variants.filter(v => v.product_id === product.id)
    })) || []

  } catch (error) {
    console.error('POS search error:', error)
    return []
  }
}

// ==========================================
// RECEIPT GENERATION
// ==========================================

export async function generateReceipt(orderId: string) {
  try {
    const supabase = await createClient()

    const { data: order, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          product_name,
          quantity,
          unit_price,
          line_total
        ),
        branch:branches(
          branch_name, 
          phone,
          address:addresses(
            address_line1,
            address_line2,
            city,
            state,
            pincode
          )
        )
      `)
      .eq('id', orderId)
      .single()

    if (error || !order) {
      return { success: false, error: 'Order not found' }
    }

    // Get store settings
    const { data: settings } = await supabase
      .from('settings')
      .select('key, value')
      .in('key', ['store_name', 'gst_number'])

    const settingsMap = settings?.reduce((acc, s) => {
      acc[s.key] = typeof s.value === 'string' ? s.value.replace(/"/g, '') : s.value
      return acc
    }, {} as Record<string, any>) || {}

    return {
      success: true,
      receipt: {
        storeName: settingsMap.store_name || 'VYBN Fashion',
        branchName: order.branch?.branch_name,
        branchAddress: order.branch?.address ?
          `${order.branch.address.address_line1}${order.branch.address.address_line2 ? ', ' + order.branch.address.address_line2 : ''}, ${order.branch.address.city}, ${order.branch.address.state} - ${order.branch.address.pincode}`
          : '',
        branchPhone: order.branch?.phone,
        gstNumber: settingsMap.gst_number,
        orderNumber: order.order_number,
        orderDate: order.created_at,
        customerName: order.customer_name,
        customerPhone: order.customer_phone,
        items: order.order_items,
        subtotal: order.subtotal,
        discount: order.discount_amount || 0,
        tax: order.tax_amount || 0,
        total: order.total_amount,
        paymentMethod: order.payment_method,
        amountTendered: order.amount_tendered,
        change: order.change_returned
      }
    }

  } catch (error) {
    console.error('Generate receipt error:', error)
    return { success: false, error: 'Failed to generate receipt' }
  }
}

// ==========================================
// SHIFT HISTORY
// ==========================================

export async function getShiftHistory(sellerId: string, limit = 10) {
  try {
    const supabase = await createClient()

    const { data: shifts, error } = await supabase
      .from('pos_shifts')
      .select(`
        *,
        branch:branches(branch_name),
        counter:counters(counter_name)
      `)
      .eq('seller_id', sellerId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Get shift history error:', error)
      return []
    }

    return shifts || []

  } catch (error) {
    console.error('Shift history error:', error)
    return []
  }
}
