import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import Link from 'next/link'
import { cn } from "@/lib/utils"

interface ProductStat {
  id: string
  name: string
  slug: string
  image: string | null
  sales: number
  revenue: number
}

interface TopProductsTableProps {
  products: ProductStat[]
  title?: string
  description?: string
  className?: string
}

export function TopProductsTable({ products, title = "Top Selling Products", description = "Best performers by revenue", className }: TopProductsTableProps) {
  const getRankStyles = (index: number) => {
    switch (index) {
      case 0: return "bg-yellow-500/20 text-yellow-600 border-yellow-500/50 shadow-[0_0_10px_rgba(234,179,8,0.2)]" // Gold
      case 1: return "bg-slate-300/30 text-slate-600 border-slate-400/50" // Silver
      case 2: return "bg-orange-700/20 text-orange-700 border-orange-700/50" // Bronze
      default: return "bg-secondary text-muted-foreground"
    }
  }

  return (
    <Card className={cn("border-2", className)}>
      <CardHeader>
        <CardTitle className="text-xl font-black uppercase tracking-widest">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {products.length > 0 ? (
            products.map((product, i) => (
              <div key={product.id || i} className="flex items-center gap-4 group">
                <div className={cn(
                  "h-8 w-8 rounded-full border flex items-center justify-center text-xs font-black flex-shrink-0 transition-all",
                  getRankStyles(i)
                )}>
                  {i + 1}
                </div>
                <Avatar className="h-12 w-12 rounded-lg border-2 bg-muted transition-transform group-hover:scale-105">
                  <AvatarImage src={product.image || ""} alt={product.name} className="object-cover" />
                  <AvatarFallback className="text-[10px] font-black">{product.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <Link 
                    href={`/admin/products/${product.id}/edit`} 
                    className="text-sm font-black leading-none hover:text-primary transition-colors truncate block uppercase tracking-tight"
                  >
                    {product.name}
                  </Link>
                  <div className="flex items-center gap-2 mt-1">
                     <Badge variant="secondary" className="text-[10px] font-bold px-1 py-0 h-4">
                        {product.sales} SOLD
                     </Badge>
                     <span className="text-[10px] text-muted-foreground font-bold uppercase">
                        Units
                     </span>
                  </div>
                </div>
                <div className="font-black text-right flex-shrink-0 text-md">
                  ₹{product.revenue.toLocaleString('en-IN')}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-muted-foreground font-bold uppercase tracking-widest text-sm">
              No product data available
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
