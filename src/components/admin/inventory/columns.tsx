"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Box, ArrowRight, ChevronRight, ChevronDown } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"

export type InventoryItem = {
  id: string
  name: string // Product name or Variant attributes string
  sku: string
  stock_quantity: number
  low_stock_threshold: number
  is_variant: boolean
  is_active: boolean
  original_product: any // Store original object for actions
  original_variant?: any
  subRows?: InventoryItem[]
}

export const createColumns = (
  onAdjust: (product: any, variant?: any) => void
): ColumnDef<InventoryItem>[] => [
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
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Product
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
        const item = row.original
        return (
            <div className="flex items-center gap-2" style={{ paddingLeft: `${row.depth * 2}rem` }}>
                {row.getCanExpand() ? (
                    <button
                        type="button"
                        onClick={row.getToggleExpandedHandler()}
                        className="cursor-pointer"
                    >
                        {row.getIsExpanded() ? (
                            <ChevronDown className="h-4 w-4" />
                        ) : (
                            <ChevronRight className="h-4 w-4" />
                        )}
                    </button>
                ) : (
                   item.is_variant ? <ArrowRight className="h-3 w-3 text-muted-foreground" /> : <Box className="h-4 w-4 text-muted-foreground" />
                )}
                
                <span className={item.is_variant ? "text-sm text-muted-foreground" : "font-medium"}>
                    {item.name}
                </span>
                {row.getCanExpand() && (
                    <Badge variant="outline" className="text-xs ml-2">Variants</Badge>
                )}
            </div>
        )
    }
  },
  {
    accessorKey: "sku",
    header: "SKU",
    cell: ({ row }) => <span className="font-mono text-sm">{row.getValue("sku") || '—'}</span>,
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
    cell: ({ row }) => <div className="font-bold pl-4">{row.getValue("stock_quantity")}</div>,
  },
  {
    accessorKey: "low_stock_threshold",
    header: "Threshold",
    cell: ({ row }) => <div className="text-muted-foreground pl-4">{row.getValue("low_stock_threshold")}</div>,
  },
  {
    accessorKey: "status",
    header: "Stock Status",
    cell: ({ row }) => {
        const item = row.original
        const isLow = item.stock_quantity <= item.low_stock_threshold
        const isOk = !isLow
        
        return (
            <Badge className={isLow ? "bg-orange-100 text-orange-800" : "bg-green-100 text-green-800"}>
                {isLow ? "Low" : "OK"}
            </Badge>
        )
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const item = row.original
      return (
        <Button 
            size="sm" 
            variant="outline" 
            onClick={() => onAdjust(item.original_product, item.original_variant)}
        >
            <ArrowUpDown className="h-3.5 w-3.5 mr-1" /> Adjust
        </Button>
      )
    },
  },
]
