"use client"

import { User, Address } from "@/lib/types/user"
import { Order } from "@/lib/types/order"
import { OrderTable } from "@/components/admin/order-table"
import { format } from "date-fns"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Mail, Phone, MapPin, Wallet, Calendar, ShieldCheck } from "lucide-react"
import { CustomerDialog } from "@/components/admin/customers/customer-dialog"
import { Button } from "@/components/ui/button"

interface CustomerViewProps {
  customer: User
  orders: Order[]
  addresses: Address[]
}

export function CustomerView({ customer, orders, addresses }: CustomerViewProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-6">
        <Avatar className="h-24 w-24 border-4 border-background shadow-sm">
          <AvatarImage src={customer.profile_image_url || undefined} />
          <AvatarFallback className="text-2xl">{customer.full_name?.charAt(0) || 'C'}</AvatarFallback>
        </Avatar>
        <div className="space-y-1 pt-2">
          <h1 className="text-3xl font-bold tracking-tight">{customer.full_name || 'Guest User'}</h1>
          <div className="flex items-center gap-4 text-muted-foreground text-sm">
            <div className="flex items-center gap-1">
                <Mail className="h-4 w-4" />
                {customer.email}
            </div>
            {customer.phone && (
                <div className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    {customer.phone}
                </div>
            )}
            <div className="flex items-center gap-1 capitalize">
                <ShieldCheck className="h-4 w-4" />
                {customer.role}
            </div>
          </div>
          <div className="flex items-center gap-4 text-muted-foreground text-sm pt-1">
             <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Joined {format(new Date(customer.created_at), "PPP")}
            </div>
          </div>
        </div>
        <div className="ml-auto flex flex-col items-end gap-2">
            <CustomerDialog mode="edit" initialData={customer}>
                <Button variant="outline" size="sm">Edit Profile</Button>
            </CustomerDialog>
            <Card className="bg-primary text-primary-foreground min-w-[200px]">
                <CardContent className="p-4 flex items-center gap-4">
                    <div className="p-2 bg-primary-foreground/10 rounded-full">
                        <Wallet className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-xs opacity-80">Wallet Balance</p>
                        <p className="text-2xl font-bold">₹{customer.wallet_balance?.toLocaleString() || 0}</p>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>

      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="addresses">Addresses</TabsTrigger>
          <TabsTrigger value="wallet">Wallet History</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4">
            <OrderTable orders={orders} />
        </TabsContent>

        <TabsContent value="addresses" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {addresses.length === 0 ? (
                    <div className="col-span-full text-center py-10 text-muted-foreground">No addresses found.</div>
                ) : (
                    addresses.map(address => (
                        <Card key={address.id}>
                            <CardHeader>
                                <CardTitle className="flex justify-between items-center text-base">
                                    <span className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        {address.address_type ? (address.address_type.charAt(0).toUpperCase() + address.address_type.slice(1)) : 'Address'}
                                    </span>
                                    {address.is_default && <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">Default</span>}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm space-y-1">
                                <p className="font-medium">{address.full_name}</p>
                                <p>{address.address_line1}</p>
                                {address.address_line2 && <p>{address.address_line2}</p>}
                                <p>{address.city}, {address.state} {address.pincode}</p>
                                <p>{address.phone}</p>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </TabsContent>

        <TabsContent value="wallet">
             <div className="text-center py-10 text-muted-foreground">
                Wallet transaction history will appear here.
             </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
