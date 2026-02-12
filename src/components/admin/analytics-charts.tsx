"use client"

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar, CartesianGrid } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface AnalyticsChartsProps {
  revenueData: { name: string; total: number }[]
  topProducts: { name: string; sales: number; revenue: number }[]
}

export function AnalyticsCharts({ revenueData, topProducts }: AnalyticsChartsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>Revenue over time (Last 30 Days)</CardTitle>
        </CardHeader>
        <CardContent className="pl-2">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={revenueData}>
              <XAxis
                dataKey="name"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `₹${value}`}
              />
              <Tooltip 
                content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                    return (
                        <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <div className="grid grid-cols-2 gap-2">
                            <div className="flex flex-col">
                            <span className="text-[0.70rem] uppercase text-muted-foreground">
                                Revenue
                            </span>
                            <span className="font-bold text-muted-foreground">
                                ₹{payload[0].value}
                            </span>
                            </div>
                        </div>
                        </div>
                    )
                    }
                    return null
                }}
              />
              <Line
                type="monotone"
                dataKey="total"
                stroke="currentColor"
                strokeWidth={2}
                activeDot={{ r: 8 }}
                className="stroke-primary"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Top Products (Revenue)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={topProducts} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 40 }}>
                 <XAxis type="number" hide />
                 <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={100} 
                    tick={{fontSize: 12}} 
                 />
                 <Tooltip />
                 <Bar dataKey="revenue" fill="currentColor" radius={[0, 4, 4, 0]} className="fill-primary" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
