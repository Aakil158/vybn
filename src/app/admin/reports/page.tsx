import { getDashboardStats, getRevenueGraph, getTopProducts, getCategoryStats, getOrderStatusStats, getCustomerStats, getCouponStats } from '@/lib/services/analytics'
import { StatsCard } from "@/components/admin/analytics/stats-card"
import { RevenueChart } from "@/components/admin/analytics/revenue-chart"
import { OrderStatusChart } from "@/components/admin/analytics/order-status-chart"
import { CategorySalesChart } from "@/components/admin/analytics/category-sales-chart"
import { CustomerGrowthChart } from "@/components/admin/analytics/customer-growth-chart"
import { TopProductsTable } from "@/components/admin/analytics/top-products-table"
import { CouponUsageChart } from "@/components/admin/analytics/coupon-usage-chart"
import { DollarSign, ShoppingBag, Users, TrendingUp } from 'lucide-react'

export default async function AdminReportsPage() {
  const [
    stats,
    revenueData,
    topProducts,
    categoryStats,
    statusStats,
    customerStats,
    couponStats
  ] = await Promise.all([
    getDashboardStats(),
    getRevenueGraph(),
    getTopProducts(),
    getCategoryStats(),
    getOrderStatusStats(),
    getCustomerStats(),
    getCouponStats()
  ])

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-7xl animate-in fade-in duration-500 overflow-x-hidden">
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-3xl font-black uppercase tracking-tighter">Reports & Analytics</h1>
        <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Deep dive into your business performance</p>
      </div>

      {/* Primary Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-10">
        <StatsCard 
          title="Total Sales" 
          value={`₹${stats?.totalRevenue.toLocaleString('en-IN')}`} 
          icon={DollarSign}
          trend={{ value: "+12.5%", positive: true }}
          description="Gross revenue"
        />
        <StatsCard 
          title="Conversion" 
          value="3.2%" 
          icon={TrendingUp}
          trend={{ value: "+0.4%", positive: true }}
          description="Avg. conversion rate"
        />
        <StatsCard 
          title="Total Orders" 
          value={stats?.totalOrders} 
          icon={ShoppingBag}
          description="Completed transactions"
        />
        <StatsCard 
          title="Customer Base" 
          value={stats?.totalCustomers} 
          icon={Users}
          trend={{ value: `+${customerStats.recent}`, positive: true }}
          description="Registered customers"
        />
      </div>

      <div className="grid gap-8 grid-cols-1 lg:grid-cols-12 mb-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-8">
          <RevenueChart 
            data={revenueData} 
            title="Revenue Performance" 
            description="Daily revenue fluctuations over the last 30 days"
          />
        </div>

        {/* Order Status Breakdown */}
        <OrderStatusChart data={statusStats} />
      </div>

      <div className="grid gap-8 grid-cols-1 lg:grid-cols-12 mb-8">
        {/* Category Performance */}
        <CategorySalesChart data={categoryStats} />

        {/* Customer Growth */}
        <CustomerGrowthChart data={customerStats.graphData} />
      </div>

      {/* Top Products Detailed */}
      <div className="grid gap-8 grid-cols-1 mb-8">
        <TopProductsTable 
          products={topProducts} 
          title="Best Performing Products"
          description="Detailed performance metrics for top 10 items"
        />
      </div>

     <div className="grid gap-8 grid-cols-1 lg:grid-cols-2">
        <CouponUsageChart data={couponStats} />
     </div>
    </div>
  )
}
