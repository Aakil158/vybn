"use client"

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444']

interface OrderStatusChartProps {
  data: {
    name: string
    value: number
  }[]
}

export function OrderStatusChart({ data }: OrderStatusChartProps) {
  return (
    <Card className="lg:col-span-4 border-2">
      <CardHeader>
        <CardTitle className="text-xl font-black uppercase tracking-widest">Order Status</CardTitle>
        <CardDescription>Current distribution of orders</CardDescription>
      </CardHeader>
      <CardContent className="h-[350px]">
        <div className="h-full w-full relative">
          <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg border-2 bg-background p-2 shadow-xl">
                      <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">{payload[0].name}</p>
                      <p className="text-md font-black">{payload[0].value} Orders</p>
                    </div>
                  )
                }
                return null
              }}
            />
          </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
           {data.map((status, i) => (
             <div key={status.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-[10px] font-black uppercase tracking-tighter truncate">{status.name}</span>
             </div>
           ))}
        </div>
      </CardContent>
    </Card>
  )
}
