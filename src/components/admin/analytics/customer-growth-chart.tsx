"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { UserPlus } from 'lucide-react'

interface CustomerGrowthChartProps {
  data: {
    name: string
    total: number
  }[]
}

export function CustomerGrowthChart({ data }: CustomerGrowthChartProps) {
  return (
    <Card className="lg:col-span-6 border-2">
       <CardHeader>
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5" />
          <CardTitle className="text-xl font-black uppercase tracking-widest">New Customers</CardTitle>
        </div>
        <CardDescription>Customer acquisition trend (30 days)</CardDescription>
      </CardHeader>
      <CardContent className="h-[400px] pl-2">
        <div className="h-full w-full relative">
          <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted-foreground) / 0.1)" />
            <XAxis 
              dataKey="name" 
              fontSize={9} 
              tickLine={false} 
              axisLine={false}
              tick={{ fontWeight: 600 }}
            />
            <YAxis 
               fontSize={9} 
               tickLine={false} 
               axisLine={false}
               tick={{ fontWeight: 600 }}
            />
            <Tooltip 
              cursor={{ fill: 'hsl(var(--muted) / 0.1)' }}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg border-2 bg-background p-2 shadow-xl">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{label}</p>
                      <p className="text-md font-black text-purple-600">{payload[0].value} SIGNUPS</p>
                    </div>
                  )
                }
                return null
              }}
            />
            <Bar dataKey="total" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
