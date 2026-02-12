"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Category } from "@/lib/services/categories"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, MoreHorizontal, Edit, Trash2, FolderTree, GripVertical } from "lucide-react"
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
  onEdit: (category: Category) => void,
  onDelete: (id: string) => void,
  onToggleActive: (category: Category) => void,
  categories: Category[]
): ColumnDef<Category>[] => [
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
    cell: ({ row }) => {
        const category = row.original
        return (
            <div className="flex items-center gap-2">
                {category.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={category.image_url} alt="" className="w-8 h-8 rounded object-cover" />
                ) : (
                <div className="w-8 h-8 rounded bg-secondary flex items-center justify-center">
                    <FolderTree className="h-4 w-4 text-muted-foreground" />
                </div>
                )}
                {category.name}
            </div>
        )
    }
  },
  {
    accessorKey: "slug",
    header: "Slug",
    cell: ({ row }) => <span className="font-mono text-sm text-muted-foreground">{row.getValue("slug")}</span>,
  },
  {
    accessorKey: "parent_id",
    header: "Parent",
    cell: ({ row }) => {
        const parentId = row.getValue("parent_id")
        const parent = categories.find(c => c.id === parentId)
        return parent ? (
            <Badge variant="outline">{parent.name}</Badge>
          ) : (
            <span className="text-muted-foreground text-sm">—</span>
          )
    }
  },
  {
    accessorKey: "is_active",
    header: "Status",
    cell: ({ row }) => {
        const category = row.original
        return (
            <Badge 
              variant={category.is_active ? "default" : "secondary"}
              className="cursor-pointer"
              onClick={() => onToggleActive(category)}
            >
              {category.is_active ? 'Active' : 'Inactive'}
            </Badge>
        )
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const category = row.original
 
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
            <DropdownMenuItem onClick={() => onEdit(category)}>
              <Edit className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem 
                className="text-destructive focus:text-destructive"
                onClick={() => onDelete(category.id)}
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
