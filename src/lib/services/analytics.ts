"use server"

import { createClient } from '@/utils/supabase/server'
import { startOfDay, subDays, format } from 'date-fns'

export async function getDashboardStats() {
  const supabase = await createClient()

  // Parallel queries for KPIs
  const [
    { count: orderCount },
    { data: revenueData },
    { count: customerCount },
    { count: productCount }
  ] = await Promise.all([
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('total_amount').eq('payment_status', 'paid'),
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
    supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true)
  ])

  // Calculate Total Revenue
  const totalRevenue = revenueData?.reduce((acc, curr) => acc + (Number(curr.total_amount) || 0), 0) || 0
  const totalOrders = orderCount || 0
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

  return {
    totalRevenue,
    totalOrders,
    totalCustomers: customerCount || 0,
    totalProducts: productCount || 0,
    avgOrderValue
  }
}

export async function getRevenueGraph() {
  const supabase = await createClient()
  
  // Get orders from last 30 days
  const thirtyDaysAgo = subDays(new Date(), 30)
  
  const { data: orders } = await supabase
    .from('orders')
    .select('created_at, total_amount')
    .gte('created_at', thirtyDaysAgo.toISOString())
    .eq('payment_status', 'paid')
    .order('created_at', { ascending: true })

  // Aggregate by day
  const dailyRevenue = new Map<string, number>()
  
  // Initialize last 30 days with 0
  for (let i = 0; i <= 30; i++) {
    const d = subDays(new Date(), i)
    const key = format(d, 'MMM dd')
    dailyRevenue.set(key, 0)
  }

  orders?.forEach(order => {
    const date = format(new Date(order.created_at), 'MMM dd')
    // We initialized map with dates, but iteration order might be reverse if we used subDays loop.
    // However, map preserves insertion order? 
    // Actually simpler: just map keys.
    const current = dailyRevenue.get(date) || 0
    dailyRevenue.set(date, current + (Number(order.total_amount) || 0))
  })

  // Convert to array and sort by date (though map keys might not be sorted if we inserted randomly, but we did subDays loop which is reverse chronological? No, loop i=0 is today, i=30 is 30 days ago.
  // We want chronological.
  const result = []
  for (let i = 30; i >= 0; i--) {
     const d = subDays(new Date(), i)
     const key = format(d, 'MMM dd')
     result.push({
         name: key,
         total: dailyRevenue.get(key) || 0
     })
  }

  return result
}

export async function getTopProducts() {
  const supabase = await createClient()

  // Get paid order items with product details
  const { data: validItems, error } = await supabase
    .from('order_items')
    .select(`
      product_id,
      quantity,
      line_total,
      product:products (
        name,
        slug,
        images:product_media(url)
      ),
      orders!inner(id)
    `)
    .eq('orders.payment_status', 'paid')

  if (error) {
    console.error('Error fetching top products:', error)
    return []
  }

  const productStats = new Map<string, { 
    id: string, 
    name: string, 
    slug: string, 
    image: string | null, 
    sales: number, 
    revenue: number 
  }>()

  validItems?.forEach(item => {
    const id = item.product_id
    if (!id) return

    const product = item.product as any
    const name = product?.name || 'Unknown'
    const slug = product?.slug || ''
    const image = product?.images?.[0]?.url || null

    const existing = productStats.get(id) || { id, name, slug, image, sales: 0, revenue: 0 }
    productStats.set(id, {
      ...existing,
      sales: existing.sales + item.quantity,
      revenue: existing.revenue + (Number(item.line_total) || 0)
    })
  })

  return Array.from(productStats.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10) // Return more for detailed reports
}

export async function getCategoryStats() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('order_items')
    .select(`
      quantity,
      line_total,
      product:products (
        category:categories (
          name
        )
      ),
      orders!inner(id)
    `)
    .eq('orders.payment_status', 'paid')

  if (error) {
    console.error('Error fetching category stats:', error)
    return []
  }

  const categoryMap = new Map<string, { name: string, sales: number, revenue: number }>()

  data?.forEach(item => {
    const categoryName = (item.product as any)?.category?.name || 'Uncategorized'
    const existing = categoryMap.get(categoryName) || { name: categoryName, sales: 0, revenue: 0 }
    
    categoryMap.set(categoryName, {
      ...existing,
      sales: existing.sales + item.quantity,
      revenue: existing.revenue + (Number(item.line_total) || 0)
    })
  })

  return Array.from(categoryMap.values()).sort((a, b) => b.revenue - a.revenue)
}

export async function getOrderStatusStats() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('orders')
    .select('order_status')

  if (error) {
    console.error('Error fetching status stats:', error)
    return []
  }

  const statusMap = new Map<string, number>()
  data?.forEach(order => {
    const status = order.order_status
    statusMap.set(status, (statusMap.get(status) || 0) + 1)
  })

  return Array.from(statusMap.entries()).map(([name, value]) => ({ name, value }))
}

export async function getCustomerStats() {
    const supabase = await createClient()

    const thirtyDaysAgo = subDays(new Date(), 30)

    const [
        { count: totalCustomers },
        { data: recentCustomers }
    ] = await Promise.all([
        supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
        supabase.from('users')
            .select('created_at')
            .eq('role', 'customer')
            .gte('created_at', thirtyDaysAgo.toISOString())
    ])

    // Aggregate by day
    const dailyGrowth = new Map<string, number>()
    for (let i = 30; i >= 0; i--) {
        const d = subDays(new Date(), i)
        dailyGrowth.set(format(d, 'MMM dd'), 0)
    }

    recentCustomers?.forEach(user => {
        const date = format(new Date(user.created_at), 'MMM dd')
        dailyGrowth.set(date, (dailyGrowth.get(date) || 0) + 1)
    })

    const graphData = Array.from(dailyGrowth.entries()).map(([name, total]) => ({ name, total }))

    return {
        total: totalCustomers || 0,
        recent: recentCustomers?.length || 0,
        graphData
    }
}


export async function getCouponStats() {
  const supabase = await createClient()

  // Fetch orders with coupon codes
  const { data: orders, error } = await supabase
    .from('orders')
    .select('coupon_code, coupon_discount')
    .neq('coupon_code', null)
    .gt('coupon_discount', 0) // Only count if discount was actually applied? Or just usage.
    // .eq('payment_status', 'paid') // Optional: only counts paid orders? Usually best practice.

  if (error) {
    console.error('Error fetching coupon stats:', error)
    return []
  }

  const statsMap = new Map<string, { code: string, count: number, totalDiscount: number }>()

  orders?.forEach(order => {
    const code = order.coupon_code
    if (!code) return

    const existing = statsMap.get(code) || { code, count: 0, totalDiscount: 0 }
    statsMap.set(code, {
        code,
        count: existing.count + 1,
        totalDiscount: existing.totalDiscount + (Number(order.coupon_discount) || 0)
    })
  })

  return Array.from(statsMap.values()).sort((a, b) => b.count - a.count)
}
