"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Product } from "@/lib/types/product"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Check, MoreHorizontal, Pencil, Trash2, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"
import Link from "next/link"

export const columns: ColumnDef<Product>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "images",
    header: "Image",
    cell: ({ row }) => {
      const images = row.original.images
      const imageUrl = images?.[0]?.url
      return imageUrl ? (
        <img
          src={imageUrl}
          alt={row.getValue("name")}
          className="h-10 w-10 object-cover rounded-md bg-muted"
        />
      ) : (
        <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center text-[10px]">
          No Img
        </div>
      )
    },
  },
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
  },
  {
    accessorKey: "sku",
    header: "SKU",
    cell: ({ row }) => row.getValue("sku") || "-",
  },
  {
    accessorKey: "selling_price",
    header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Price
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
    cell: ({ row }) => {
      const product = row.original
      const formatter = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      })

      if (product.has_variants && product.variants && product.variants.length > 0) {
        const prices = product.variants.map(v => v.selling_price || 0)
        const minPrice = Math.min(...prices)
        const maxPrice = Math.max(...prices)

        if (minPrice === maxPrice) {
          return formatter.format(minPrice)
        }
        return `${formatter.format(minPrice)} - ${formatter.format(maxPrice)}`
      }

      const price = parseFloat(row.getValue("selling_price") || "0")
      return formatter.format(price)
    },
  },
  {
    accessorKey: "is_active",
    header: "Status",
    cell: ({ row }) => {
      const isActive = row.getValue("is_active")
      return (
        <Badge variant={isActive ? "default" : "secondary"}>
          {isActive ? "Active" : "Draft"}
        </Badge>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(String(row.getValue(id)))
    },
  },
  {
    accessorKey: "stock_quantity",
    header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Stock
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
    cell: ({ row }) => {
        const product = row.original
        if (product.has_variants && product.variants) {
            const totalStock = product.variants.reduce((sum, v) => sum + (v.stock_quantity || 0), 0)
            return (
                <div className="flex flex-col">
                    <span>{totalStock}</span>
                    <span className="text-[10px] text-muted-foreground">{product.variants.length} variations</span>
                </div>
            )
        }
        return row.getValue("stock_quantity") || "0"
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const product = row.original
 
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem asChild>
                <Link href={`/admin/products/${product.id}/edit`} className="w-full cursor-pointer flex items-center">
                    <Pencil className="mr-2 h-4 w-4" /> Edit
                </Link>
            </DropdownMenuItem>
            <DropdownMenuItem 
                className="cursor-pointer"
                onClick={() => {
                    const event = new CustomEvent('toggle-product-status', { 
                        detail: { id: product.id, isActive: !product.is_active } 
                    });
                    window.dispatchEvent(event);
                }}
            >
              {product.is_active ? (
                <><X className="mr-2 h-4 w-4" /> Mark as Draft</>
              ) : (
                <><Check className="mr-2 h-4 w-4" /> Mark as Active</>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem 
                className="text-destructive focus:text-destructive cursor-pointer"
                onClick={() => {
                    const event = new CustomEvent('delete-product', { detail: product.id });
                    window.dispatchEvent(event);
                }}
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
