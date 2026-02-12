import { getDashboardStats, getRevenueGraph, getTopProducts } from '@/lib/services/analytics'
import { DollarSign, ShoppingBag, Users, Activity } from "lucide-react"
import { StatsCard } from "@/components/admin/analytics/stats-card"
import { RevenueChart } from "@/components/admin/analytics/revenue-chart"
import { TopProductsTable } from "@/components/admin/analytics/top-products-table"

export default async function AdminDashboard() {
  const [stats, graphData, topProducts] = await Promise.all([
    getDashboardStats(),
    getRevenueGraph(),
    getTopProducts()
  ])

  return (
    <div className="container p-8 max-w-7xl">
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-4xl font-black uppercase tracking-tighter">Dashboard</h1>
        <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs">Real-time store performance overview</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatsCard 
          title="Total Revenue" 
          value={`₹${stats?.totalRevenue.toLocaleString('en-IN')}`} 
          icon={DollarSign}
          trend={{ value: "+20.1%", positive: true }}
          description="from last month"
        />
        <StatsCard 
          title="Orders" 
          value={`+${stats?.totalOrders}`} 
          icon={ShoppingBag}
          trend={{ value: "+180.1%", positive: true }}
          description="from last month"
        />
        <StatsCard 
          title="Customers" 
          value={`+${stats?.totalCustomers}`} 
          icon={Users}
          trend={{ value: "+19%", positive: true }}
          description="from last month"
        />
        <StatsCard 
          title="Avg Order Value" 
          value={`₹${stats?.avgOrderValue.toFixed(0)}`} 
          icon={Activity}
          trend={{ value: "+201", positive: true }}
          description="since last hour"
        />
      </div>

      <div className="grid gap-8 grid-cols-1 lg:grid-cols-7">
        {/* Revenue Chart */}
        <div className="lg:col-span-4">
          <RevenueChart 
            data={graphData} 
            title="Revenue Stream" 
            description="Daily revenue performance for the last 30 days"
          />
        </div>

        {/* Top Products */}
        <div className="lg:col-span-3">
          <TopProductsTable 
            products={topProducts.slice(0, 5)} 
          />
        </div>
      </div>
    </div>
  )
}
