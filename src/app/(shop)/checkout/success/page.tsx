import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Package, ArrowRight, Home } from 'lucide-react'
import { Separator } from '@/components/ui/separator'

interface SuccessPageProps {
  searchParams: Promise<{ order?: string }>
}

export default async function OrderSuccessPage({ searchParams }: SuccessPageProps) {
  const params = await searchParams
  const orderNumber = params.order

  return (
    <div className="container px-4 md:px-6 py-16 max-w-xl mx-auto">
      <div className="flex flex-col items-center justify-center text-center space-y-6">
        <div className="h-20 w-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
          <CheckCircle2 className="h-10 w-10 text-green-600" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold uppercase tracking-wide">Order Confirmed!</h1>
          <p className="text-muted-foreground">
            Thank you for your purchase. You will receive a confirmation email shortly.
          </p>
        </div>

        {/* Order Number */}
        {orderNumber && (
          <div className="w-full bg-secondary/30 p-6 rounded-lg space-y-2">
            <p className="text-sm text-muted-foreground uppercase tracking-wide">
              Order Number
            </p>
            <p className="text-xl font-bold font-mono">
              {orderNumber}
            </p>
            <p className="text-xs text-muted-foreground">
              Save this for tracking your order
            </p>
          </div>
        )}

        <Separator />

        <div className="flex flex-col sm:flex-row gap-3 w-full pt-4">
          <Link href="/account?tab=orders" className="flex-1">
            <Button variant="outline" className="w-full gap-2">
              <Package className="h-4 w-4" />
              View Orders
            </Button>
          </Link>
          <Link href="/products" className="flex-1">
            <Button className="w-full gap-2">
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground pt-4"
        >
          <Home className="h-4 w-4" />
          Return to Home
        </Link>
      </div>
    </div>
  )
}
