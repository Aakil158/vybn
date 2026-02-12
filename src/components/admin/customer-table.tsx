"use client"

import Link from "next/link"
import { User } from "@/lib/types/user"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"
import { format } from "date-fns"

interface CustomerTableProps {
  customers: (User & { orders?: { count: number }[] })[]
}

export function CustomerTable({ customers }: CustomerTableProps) {
  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Wallet</TableHead>
            <TableHead>Orders</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {customers.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={7}
                className="text-center h-24 text-muted-foreground"
              >
                No customers found.
              </TableCell>
            </TableRow>
          ) : (
            customers.map((customer) => {
              const orderCount = customer.orders?.[0]?.count || 0
              return (
              <TableRow key={customer.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={customer.profile_image_url || undefined} />
                      <AvatarFallback>{customer.full_name?.charAt(0) || 'C'}</AvatarFallback>
                    </Avatar>
                    <span>{customer.full_name || 'Guest'}</span>
                  </div>
                </TableCell>
                <TableCell>{customer.email}</TableCell>
                <TableCell>{customer.phone || '-'}</TableCell>
                <TableCell>₹{customer.wallet_balance?.toLocaleString() || 0}</TableCell>
                <TableCell>{orderCount}</TableCell>
                <TableCell>
                  {format(new Date(customer.created_at), "MMM d, yyyy")}
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/admin/customers/${customer.id}`}>
                    <Button variant="ghost" size="icon">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            )})
          )}
        </TableBody>
      </Table>
    </div>
  )
}
