"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Eye, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { format } from "date-fns"
import { DataTableColumnHeader } from "@/components/ui/data-table-column-header"

export type Review = {
  id: string
  rating: number
  title?: string
  comment?: string
  images?: string[]
  is_verified_purchase: boolean
  is_approved: boolean
  created_at: string
  user?: { full_name: string; email: string }
  product?: { name: string; slug: string }
}

export const columns: ColumnDef<Review>[] = [
  {
    accessorKey: "product.name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Product" />
    ),
    cell: ({ row }) => {
      const product = row.original.product
      return (
        <Link 
          href={`/products/${product?.slug}`} 
          className="font-medium hover:underline text-sm"
        >
          {product?.name || "Unknown Product"}
        </Link>
      )
    },
  },
  {
    accessorKey: "user.full_name",
    id: "user_full_name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Customer" />
    ),
    cell: ({ row }) => {
      const user = row.original.user
      return (
        <div className="flex flex-col">
          <span className="text-sm font-medium">{user?.full_name || "Guest"}</span>
          <span className="text-xs text-muted-foreground">{user?.email}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "rating",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Rating" />
    ),
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-1">
          <span className="font-medium">{row.getValue("rating")}</span>
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
        </div>
      )
    },
  },
  {
    accessorKey: "comment",
    header: "Review",
    cell: ({ row }) => {
      const title = row.original.title
      const comment = row.original.comment
      return (
        <div className="max-w-[300px] truncate text-sm">
          {title && <span className="font-semibold block">{title}</span>}
          <span className="text-muted-foreground">{comment || "No text"}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "is_approved",
    header: "Status",
    cell: ({ row }) => {
      const isApproved = row.getValue("is_approved")
      return (
        <Badge variant={isApproved ? "default" : "secondary"}>
          {isApproved ? "Approved" : "Pending"}
        </Badge>
      )
    },
    filterFn: (row, id, value) => {
      const isApproved = row.getValue(id)
      return value.includes(isApproved ? "approved" : "pending")
    },
  },
  {
    accessorKey: "created_at",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Date" />
    ),
    cell: ({ row }) => format(new Date(row.getValue("created_at")), "MMM d, yyyy"),
  },
  {
    id: "actions",
    cell: ({ row, table }) => {
      const review = row.original
      // We need to access the page's handler functions. 
      // Typically we pass them in meta or use a custom cell component prop if possible.
      // Or we define the cell component in the Page and pass it to columns?
      // Since columns are defined outside, we can use `table.options.meta`.
      // Let's assume we pass handlers via meta.
      const meta = table.options.meta as any

      return (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon" onClick={() => meta?.viewReview(review)}>
            <Eye className="h-4 w-4" />
          </Button>
          {!review.is_approved && (
            <Button variant="outline" size="icon" onClick={() => meta?.approveReview(review.id)}>
                <CheckCircle className="h-4 w-4 text-green-600" />
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={() => meta?.deleteReview(review.id)}>
             <XCircle className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      )
    },
  },
]
