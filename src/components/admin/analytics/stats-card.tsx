import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  trend?: {
    value: string
    positive: boolean
  }
  className?: string
}

export function StatsCard({ title, value, description, icon: Icon, trend, className }: StatsCardProps) {
  // Map titles to colors for variety
  const colorMap: Record<string, string> = {
    "Total Sales": "text-blue-600 bg-blue-500/10",
    "Conversion": "text-purple-600 bg-purple-500/10",
    "Total Orders": "text-orange-600 bg-orange-500/10",
    "Customer Base": "text-teal-600 bg-teal-500/10",
  }
  const colorClass = colorMap[title] || "text-muted-foreground bg-muted/20"

  return (
    <Card className={cn("overflow-hidden border-2 transition-all hover:border-primary/50", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
        <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{title}</CardTitle>
        <div className={cn("p-2 rounded-lg", colorClass.split(' ')[1])}>
          <Icon className={cn("h-4 w-4", colorClass.split(' ')[0])} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-black tracking-tight">{value}</div>
        {(description || trend) && (
          <div className="flex items-center gap-2 mt-1">
             {trend && (
              <span className={cn(
                "text-[10px] font-bold px-1.5 py-0.5 rounded",
                trend.positive ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-600"
              )}>
                {trend.value}
              </span>
            )}
            {description && (
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">
                {description}
              </p>
            )}
          </div>
        )}
      </CardContent>
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 -mr-4 -mt-4 opacity-[0.05]">
        <Icon className={cn("h-20 w-20 rotate-12", colorClass.split(' ')[0])} />
      </div>
    </Card>
  )
}
