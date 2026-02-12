"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, TooltipProps } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface CouponUsageChartProps {
  data: { code: string; count: number; totalDiscount: number }[]
}

export function CouponUsageChart({ data }: CouponUsageChartProps) {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Top Coupons by Usage</CardTitle>
        <CardDescription>
          Most frequently used coupons
        </CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data}>
            <XAxis
              dataKey="code"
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
              tickFormatter={(value) => `${value}`}
            />
             <Tooltip 
                cursor={{fill: 'transparent'}}
                content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                    const data = payload[0].payload as any;
                    return (
                        <div className="rounded-lg border bg-background p-2 shadow-sm">
                        <div className="grid grid-cols-2 gap-2">
                            <div className="flex flex-col">
                            <span className="text-[0.70rem] uppercase text-muted-foreground">
                                Usage Count
                            </span>
                            <span className="font-bold text-muted-foreground">
                                {data.count}
                            </span>
                            </div>
                            <div className="flex flex-col">
                            <span className="text-[0.70rem] uppercase text-muted-foreground">
                                Total Discount
                            </span>
                            <span className="font-bold text-muted-foreground">
                                ₹{data.totalDiscount.toLocaleString()}
                            </span>
                            </div>
                        </div>
                        </div>
                    )
                    }
                    return null
                }}
              />
            <Bar
              dataKey="count"
              fill="currentColor"
              radius={[4, 4, 0, 0]}
              className="fill-primary"
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
