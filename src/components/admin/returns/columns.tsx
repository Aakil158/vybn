"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Return } from "@/lib/services/returns"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Eye, CheckCircle, XCircle, DollarSign, Clock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

export const createColumns = (
  onView: (ret: Return) => void,
  onAction: (ret: Return, action: 'approve' | 'reject' | 'refund') => void
): ColumnDef<Return>[] => [
  {
    accessorKey: "return_number",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Return #
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => <div className="font-mono font-bold">{row.getValue("return_number")}</div>,
  },
  {
    accessorKey: "order.order_number",
    id: "order_number",
    header: "Order",
    cell: ({ row }) => <div className="font-mono text-sm">{row.original.order?.order_number}</div>,
  },
  {
    accessorKey: "user.full_name",
    id: "user_full_name",
    header: "Customer",
    cell: ({ row }) => (
      <div className="text-sm">
        <div className="font-medium">{row.original.user?.full_name}</div>
        <div className="text-muted-foreground">{row.original.user?.email}</div>
      </div>
    ),
  },
  {
    id: "items",
    header: "Items",
    cell: ({ row }) => <span className="text-sm">{row.original.items?.length || 0} item(s)</span>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as string
      switch (status) {
        case 'pending':
          return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
        case 'approved':
          return <Badge className="bg-blue-100 text-blue-800"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>
        case 'rejected':
          return <Badge className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>
        case 'refunded':
          return <Badge className="bg-green-100 text-green-800"><DollarSign className="h-3 w-3 mr-1" />Refunded</Badge>
        case 'completed':
          return <Badge className="bg-gray-100 text-gray-800">Completed</Badge>
        default:
          return <Badge>{status}</Badge>
      }
    },
  },
  {
    accessorKey: "created_at",
    header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
    cell: ({ row }) => <div className="text-sm text-muted-foreground">{format(new Date(row.getValue("created_at")), 'dd MMM yyyy')}</div>,
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const ret = row.original
      return (
        <div className="flex items-center justify-end gap-1">
            <Button size="sm" variant="ghost" onClick={() => onView(ret)}>
                <Eye className="h-4 w-4" />
            </Button>
            {ret.status === 'pending' && (
                <>
                <Button size="sm" variant="outline" className="ml-1" onClick={() => onAction(ret, 'approve')}>
                    <CheckCircle className="h-4 w-4 mr-1" /> Approve
                </Button>
                <Button size="sm" variant="ghost" className="text-destructive ml-1" onClick={() => onAction(ret, 'reject')}>
                    <XCircle className="h-4 w-4" />
                </Button>
                </>
            )}
            {ret.status === 'approved' && (
                <Button size="sm" className="ml-1" onClick={() => onAction(ret, 'refund')}>
                <DollarSign className="h-4 w-4 mr-1" /> Refund
                </Button>
            )}
        </div>
      )
    },
  },
]
