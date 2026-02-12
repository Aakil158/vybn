"use client"

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tag } from 'lucide-react'

interface CategorySalesChartProps {
  data: {
    name: string
    revenue: number
  }[]
}

export function CategorySalesChart({ data }: CategorySalesChartProps) {
  return (
    <Card className="lg:col-span-6 border-2">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5" />
          <CardTitle className="text-xl font-black uppercase tracking-widest">Category Sales</CardTitle>
        </div>
        <CardDescription>Revenue distribution across categories</CardDescription>
      </CardHeader>
      <CardContent className="h-[400px]">
        <div className="h-full w-full relative">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ left: 40 }}>
               <XAxis type="number" hide />
               <YAxis 
                dataKey="name" 
                type="category" 
                tick={{ fontSize: 9, fontWeight: 700 }} 
                width={70}
                axisLine={false}
                tickLine={false}
               />
               <Tooltip 
                cursor={{ fill: 'transparent' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="rounded-lg border-2 bg-background p-2 shadow-xl">
                        <p className="text-sm font-black text-primary">₹{payload[0].value?.toLocaleString('en-IN')}</p>
                      </div>
                    )
                  }
                  return null
                }}
               />
               <Bar dataKey="revenue" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
         </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
