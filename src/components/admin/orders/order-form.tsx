"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { 
  Plus, 
  Trash2, 
  User, 
  Search, 
  Package, 
  CreditCard, 
  Truck, 
  Save, 
  ArrowLeft,
  X,
  PlusCircle,
  ChevronDown
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { 
  createOrder, 
  updateOrder 
} from "@/lib/services/orders"
import { getCustomers, getCustomerAddresses } from "@/lib/services/customers"
import { getProducts } from "@/lib/services/products"
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { CustomerDialog } from "@/components/admin/customers/customer-dialog"
import { AddressFields } from "@/components/common/address-form"

const orderItemSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  variantId: z.string().optional().nullable(),
  name: z.string(),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  price: z.number().min(0, "Price cannot be negative"),
  slug: z.string()
})

const addressSchema = z.object({
  full_name: z.string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters")
    .regex(/^[a-zA-Z\s.'-]+$/, "Name can only contain letters, spaces, dots, apostrophes, and hyphens"),
  phone: z.string()
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  email: z.string().email().optional().or(z.literal('')),
  address_line1: z.string()
    .min(5, "Address must be at least 5 characters")
    .max(100, "Address must be at most 100 characters"),
  address_line2: z.string()
    .max(100, "Address Line 2 must be at most 100 characters")
    .optional()
    .or(z.literal('')),
  city: z.string()
    .min(2, "City must be at least 2 characters")
    .max(50, "City must be at most 50 characters")
    .regex(/^[a-zA-Z\s.'-]+$/, "City can only contain letters"),
  state: z.string()
    .min(2, "State must be at least 2 characters")
    .max(50, "State must be at most 50 characters")
    .regex(/^[a-zA-Z\s]+$/, "State can only contain letters"),
  postal_code: z.string()
    .regex(/^\d{6}$/, "Pincode must be exactly 6 digits"),
})

const orderSchema = z.object({
  userId: z.string().optional().nullable(),
  customerName: z.string().min(2, "Customer name is required"),
  customerEmail: z.string().email(),
  customerPhone: z.string()
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  items: z.array(orderItemSchema).min(1, "At least one item is required"),
  subtotal: z.number(),
  shippingCost: z.number().min(0),
  discountAmount: z.number().min(0),
  taxAmount: z.number().min(0),
  totalAmount: z.number(),
  shippingAddressSnapshot: addressSchema,
  billingAddressSnapshot: addressSchema,
  paymentStatus: z.enum(['pending', 'paid', 'failed']),
  paymentMethod: z.enum(['razorpay', 'cod', 'cash', 'card', 'upi', 'wallet']),
  orderStatus: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned', 'refunded']),
  deliveryNotes: z.string().optional()
})

type OrderFormValues = z.infer<typeof orderSchema>

interface OrderFormProps {
  initialData?: any
}

export function OrderForm({ initialData }: OrderFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [customers, setCustomers] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [customerSearchOpen, setCustomerSearchOpen] = useState(false)
  const [productSearchOpen, setProductSearchOpen] = useState(false)

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema) as any,
    defaultValues: {
      userId: initialData?.user_id || '',
      customerName: initialData?.customer_name || '',
      customerEmail: initialData?.customer_email || '',
      customerPhone: initialData?.customer_phone || '',
      items: initialData?.items?.map((item: any) => ({
        productId: item.product_id,
        variantId: item.variant_id,
        name: item.product_name,
        quantity: item.quantity,
        price: item.unit_price,
        slug: item.sku || ''
      })) || [],
      subtotal: initialData?.subtotal || 0,
      shippingCost: initialData?.shipping_cost || 0,
      discountAmount: initialData?.discount_amount || 0,
      taxAmount: initialData?.tax_amount || 0,
      totalAmount: initialData?.total_amount || 0,
      shippingAddressSnapshot: initialData?.shipping_address_snapshot || {
        full_name: '',
        phone: '',
        email: '',
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        postal_code: '',
      },
      billingAddressSnapshot: initialData?.billing_address_snapshot || {
        full_name: '',
        phone: '',
        email: '',
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        postal_code: '',
      },
      paymentStatus: initialData?.payment_status || 'pending',
      paymentMethod: initialData?.payment_method || 'cash',
      orderStatus: initialData?.order_status || 'pending',
      deliveryNotes: initialData?.delivery_notes || ''
    }
  })

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "items"
  })

  // Watchers for real-time calculations
  const watchedItems = form.watch('items')
  const watchedShipping = form.watch('shippingCost')
  const watchedDiscount = form.watch('discountAmount')

  useEffect(() => {
    const subtotal = watchedItems.reduce((acc, item) => acc + (item.price * item.quantity), 0)
    const total = subtotal + Number(watchedShipping) - Number(watchedDiscount)
    
    form.setValue('subtotal', subtotal)
    form.setValue('totalAmount', Math.max(0, total))
  }, [watchedItems, watchedShipping, watchedDiscount, form])

  // Fetch initial data
  useEffect(() => {
    async function fetchData() {
        const [custRes, prodRes] = await Promise.all([
            getCustomers({ limit: 100 }),
            getProducts({ limit: 100 })
        ])
        if (custRes.data) setCustomers(custRes.data)
        if (prodRes.data) setProducts(prodRes.data)
    }
    fetchData()
  }, [])

  const onCustomerChange = async (customer: any) => {
    form.setValue('userId', customer.id)
    form.setValue('customerName', customer.full_name || '')
    form.setValue('customerEmail', customer.email || '')
    form.setValue('customerPhone', customer.phone || '')
    
    // Auto-fill address if possible
    const addresses = await getCustomerAddresses(customer.id)
    if (addresses && addresses.length > 0) {
        const primary = addresses[0] // Assume first is primary
        const snapshot = {
            full_name: customer.full_name || '',
            phone: customer.phone || '',
            email: customer.email || '',
            address_line1: primary.address_line1 || '',
            address_line2: primary.address_line2 || '',
            city: primary.city || '',
            state: primary.state || '',
            postal_code: primary.pincode || primary.postal_code || '',
        }
        form.setValue('shippingAddressSnapshot', snapshot)
        form.setValue('billingAddressSnapshot', snapshot)
    }
    setCustomerSearchOpen(false)
  }

  const addProduct = (product: any) => {
    append({
        productId: product.id,
        variantId: null,
        name: product.name,
        quantity: 1,
        price: product.price || 0,
        slug: product.slug
    })
    setProductSearchOpen(false)
  }

  async function onSubmit(values: OrderFormValues) {
    try {
      setLoading(true)
      
      // Map postal_code back to pincode for API compatibility
      const mappedValues = {
        ...values,
        shippingAddressSnapshot: {
          ...values.shippingAddressSnapshot,
          pincode: (values.shippingAddressSnapshot as any).postal_code || '',
        },
        billingAddressSnapshot: {
          ...values.billingAddressSnapshot,
          pincode: (values.billingAddressSnapshot as any).postal_code || '',
        }
      };

      if (initialData) {
        await updateOrder(initialData.id, mappedValues as any)
        toast.success("Order updated successfully")
      } else {
        await createOrder(mappedValues as any)
        toast.success("Order created successfully")
      }
      router.push('/admin/orders')
      router.refresh()
    } catch (error: any) {
      toast.error(error.message || "Failed to save order")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                   <h1 className="text-3xl font-black uppercase tracking-widest">{initialData ? 'Edit Order' : 'Create New Order'}</h1>
                   <p className="text-muted-foreground italic text-sm">Manually create or update customer orders.</p>
                </div>
            </div>
            <Button onClick={form.handleSubmit(onSubmit)} disabled={loading}>
                <Save className="h-4 w-4 mr-2" />
                {loading ? 'Saving...' : 'Save Order'}
            </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
                {/* Items Section */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between sm:space-y-0">
                        <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Package className="h-5 w-5 text-primary" />
                                Line Items
                            </CardTitle>
                            <CardDescription>Manage products in this order.</CardDescription>
                        </div>
                        <Popover open={productSearchOpen} onOpenChange={setProductSearchOpen}>
                            <PopoverTrigger asChild>
                                <Button variant="outline" size="sm">
                                    <PlusCircle className="h-4 w-4 mr-2" /> Add Item
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[350px] p-0" align="end">
                                <Command>
                                    <CommandInput placeholder="Search products..." />
                                    <CommandList>
                                        <CommandEmpty>No product found.</CommandEmpty>
                                        <CommandGroup>
                                            {products.map((p) => (
                                                <CommandItem 
                                                    key={p.id} 
                                                    onSelect={() => addProduct(p)}
                                                    className="flex flex-col items-start"
                                                >
                                                    <span className="font-medium">{p.name}</span>
                                                    <span className="text-xs text-muted-foreground uppercase">₹{p.price} • SKU: {p.slug}</span>
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead className="w-[120px]">Price</TableHead>
                                    <TableHead className="w-[100px]">Qty</TableHead>
                                    <TableHead className="w-[120px] text-right">Total</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {fields.map((field, index) => (
                                    <TableRow key={field.id}>
                                        <TableCell>
                                            <p className="font-medium">{field.name}</p>
                                            <p className="text-[10px] text-muted-foreground uppercase font-mono">{field.slug}</p>
                                        </TableCell>
                                        <TableCell>
                                            <Input 
                                                type="number" 
                                                {...form.register(`items.${index}.price`, { valueAsNumber: true })} 
                                                className="h-8"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Input 
                                                type="number" 
                                                {...form.register(`items.${index}.quantity`, { valueAsNumber: true })} 
                                                className="h-8"
                                            />
                                        </TableCell>
                                        <TableCell className="text-right font-bold">
                                            ₹{(watchedItems[index]?.price * watchedItems[index]?.quantity || 0).toLocaleString()}
                                        </TableCell>
                                        <TableCell>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(index)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {fields.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground italic">
                                            No items added. Use the "Add Item" button to select products.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Address Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Truck className="h-5 w-5 text-primary" />
                                Shipping Address
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <AddressFields control={form.control} prefix="shippingAddressSnapshot." hideAddressType />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <CreditCard className="h-5 w-5 text-primary" />
                                Billing Address
                            </CardTitle>
                            <Button variant="ghost" size="sm" onClick={() => form.setValue('billingAddressSnapshot', form.getValues('shippingAddressSnapshot'))}>
                                Same as shipping
                            </Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <AddressFields control={form.control} prefix="billingAddressSnapshot." hideAddressType />
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="space-y-6">
                 {/* Customer Selection */}
                 <Card className="border-primary/20 bg-primary/5">
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <User className="h-4 w-4" />
                            Customer Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex gap-2">
                            <Popover open={customerSearchOpen} onOpenChange={setCustomerSearchOpen}>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" role="combobox" className="w-full justify-between h-auto py-2">
                                        {form.getValues('customerName') || 'Select/Search Customer'}
                                        <Search className="h-4 w-4 ml-2 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[300px] p-0" align="start">
                                    <Command>
                                        <CommandInput placeholder="Search users..." />
                                        <CommandList>
                                            <CommandEmpty>No customer found.</CommandEmpty>
                                            <CommandGroup>
                                                {customers.map((c) => (
                                                    <CommandItem key={c.id} onSelect={() => onCustomerChange(c)}>
                                                        <div className="flex flex-col">
                                                            <span>{c.full_name}</span>
                                                            <span className="text-[10px] text-muted-foreground">{c.email}</span>
                                                        </div>
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                            <CustomerDialog onSuccess={onCustomerChange}>
                                <Button variant="outline" size="icon" type="button" title="Create New Customer">
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </CustomerDialog>
                        </div>
                        <Separator />
                        <div className="space-y-3">
                            <div className="grid gap-1.5">
                                <Label className="text-xs uppercase text-muted-foreground font-black">Manual Details</Label>
                                <Input placeholder="Guest Name" {...form.register('customerName')} />
                                <Input placeholder="Email Address" {...form.register('customerEmail')} />
                                <Input 
                                  placeholder="Phone Number" 
                                  type="tel"
                                  maxLength={10}
                                  {...form.register('customerPhone')}
                                  onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, '')
                                    form.setValue('customerPhone', value)
                                  }}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Order Summary */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Order Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span>₹{(form.watch('subtotal')).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-muted-foreground">Shipping</span>
                                <div className="w-24">
                                    <Input type="number" {...form.register('shippingCost', { valueAsNumber: true })} className="h-7 text-right" />
                                </div>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-muted-foreground">Discount</span>
                                <div className="w-24">
                                    <Input type="number" {...form.register('discountAmount', { valueAsNumber: true })} className="h-7 text-right" />
                                </div>
                            </div>
                            <div className="pt-2 border-t flex justify-between items-center">
                                <span className="font-bold">Total</span>
                                <span className="text-xl font-black">₹{(form.watch('totalAmount')).toLocaleString()}</span>
                            </div>
                         </div>
                    </CardContent>
                </Card>

                {/* Status & Payment */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Status & Payment</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid gap-2">
                            <Label>Order Status</Label>
                            <Select 
                                value={form.watch('orderStatus')} 
                                onValueChange={(v: any) => form.setValue('orderStatus', v)}
                            >
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="confirmed">Confirmed</SelectItem>
                                    <SelectItem value="processing">Processing</SelectItem>
                                    <SelectItem value="shipped">Shipped</SelectItem>
                                    <SelectItem value="delivered">Delivered</SelectItem>
                                    <SelectItem value="cancelled">Cancelled</SelectItem>
                                    <SelectItem value="returned">Returned</SelectItem>
                                    <SelectItem value="refunded">Refunded</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Payment Status</Label>
                            <Select 
                                value={form.watch('paymentStatus')} 
                                onValueChange={(v: any) => form.setValue('paymentStatus', v)}
                            >
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="paid">Paid</SelectItem>
                                    <SelectItem value="failed">Failed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Payment Method</Label>
                            <Select 
                                value={form.watch('paymentMethod')} 
                                onValueChange={(v: any) => form.setValue('paymentMethod', v)}
                            >
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="razorpay">Razorpay</SelectItem>
                                    <SelectItem value="cod">Cash on Delivery</SelectItem>
                                    <SelectItem value="cash">Cash (Manual)</SelectItem>
                                    <SelectItem value="card">Card (Manual)</SelectItem>
                                    <SelectItem value="upi">UPI (Manual)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Delivery Notes</Label>
                            <Textarea {...form.register('deliveryNotes')} placeholder="Any special instructions..." className="h-20" />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
  )
}
