"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Attribute } from "@/lib/services/attributes"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, MoreHorizontal, Edit2, Trash2, Palette } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu"

export const createColumns = (
  onEdit: (attribute: Attribute) => void,
  onDelete: (id: string) => void
): ColumnDef<Attribute>[] => [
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
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => <span className="font-medium">{row.getValue("name")}</span>,
  },
  {
    accessorKey: "input_type",
    header: "Input Type",
    cell: ({ row }) => {
      const type = row.original.input_type || 'text'
      return (
          <Badge variant="outline" className="capitalize">
            {type === 'color' && <Palette className="h-3 w-3 mr-1" />}
            {type}
          </Badge>
      )
    }
  },
  {
    accessorKey: "values",
    header: "Values",
    cell: ({ row }) => {
        const values = row.original.values || {}
        const entries = Object.entries(values)
        const type = row.original.input_type
        return (
            <div className="flex flex-wrap gap-1 max-w-[300px]">
                {entries.slice(0, 5).map(([key, val], i) => (
                    <Badge key={i} variant="secondary" className="text-xs gap-1.5 pr-2">
                        {type === 'color' && (
                           <div 
                             className="w-3 h-3 rounded-full border shadow-sm shrink-0" 
                             style={{
                                 backgroundColor: val.startsWith('#') ? val : `#${val}`, 
                                 minWidth: '12px'
                             }} 
                           />
                        )}
                        <span>{key}</span>
                        {type !== 'text' && type !== 'color' && <span className="text-muted-foreground opacity-70 font-mono">({val})</span>}
                    </Badge>
                ))}
                {entries.length > 5 && (
                    <Badge variant="outline" className="text-xs">+{entries.length - 5} more</Badge>
                )}
            </div>
        )
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const attribute = row.original
 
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
            <DropdownMenuItem onClick={() => onEdit(attribute)}>
              <Edit2 className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem 
                className="text-destructive focus:text-destructive"
                onClick={() => onDelete(attribute.id)}
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
