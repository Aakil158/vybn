"use client"

import { Button } from "@/components/ui/button"
import { Construction, Tag } from "lucide-react"

export default function OffersPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
      <div className="bg-primary/10 p-4 rounded-full">
        <Tag className="h-10 w-10 text-primary" />
      </div>
      <div>
        <h1 className="text-2xl font-bold">Offers & Discounts</h1>
        <p className="text-muted-foreground max-w-sm mt-2">
            Manage coupons, discount codes, and seasonal offers here.
        </p>
      </div>
      <Button variant="outline" className="mt-4">
        + Create New Coupon
      </Button>
    </div>
  )
}
