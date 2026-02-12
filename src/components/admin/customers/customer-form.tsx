"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { User } from "@/lib/types/user"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { createCustomer, updateCustomer } from "@/lib/services/customers"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { MediaUpload } from "@/components/admin/media-upload"

const customerSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits").optional().or(z.literal('')),
  password: z.string().min(6, "Password must be at least 6 characters").optional().or(z.literal('')),
  profile_image_url: z.array(z.string()).optional(),
  role: z.enum(["customer", "admin", "seller", "blogger"]).optional(),
  wallet_balance: z.coerce.number().optional(),
  is_active: z.boolean().optional(),
})

type CustomerFormValues = z.infer<typeof customerSchema>

interface CustomerFormProps {
  initialData?: User | null
  onSuccess?: (customer: User) => void
}

export function CustomerForm({ initialData, onSuccess }: CustomerFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema) as any,
    defaultValues: {
      full_name: initialData?.full_name || "",
      email: initialData?.email || "",
      phone: initialData?.phone || "",
      password: "",
      profile_image_url: initialData?.profile_image_url ? [initialData.profile_image_url] : [],
      role: (initialData?.role as any) || "customer",
      wallet_balance: initialData?.wallet_balance || 0,
      is_active: initialData?.is_active ?? true,
    },
  })

  async function onSubmit(data: CustomerFormValues) {
    try {
      setLoading(true)
      let customer: User

      const payload = {
          ...data,
          profile_image_url: data.profile_image_url?.[0] || null
      }

      if (initialData) {
        // Remove password from associated update payload as we don't handle it here yet
        const { password, ...updateData } = payload
        customer = await updateCustomer(initialData.id, updateData)
        toast.success("Customer updated successfully")
      } else {
        if (data.password && data.password.length < 6) {
             form.setError('password', { message: 'Password is required and must be at least 6 characters' })
             setLoading(false)
             return
        }
        
        customer = await createCustomer({
            ...payload,
            password: data.password || undefined
        })
        toast.success("Customer created successfully")
      }

      onSuccess?.(customer)
    } catch (error: any) {
      toast.error(error.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        
        <FormField
          control={form.control}
          name="profile_image_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Profile Image</FormLabel>
              <FormControl>
                <MediaUpload 
                    value={field.value || []} 
                    onChange={field.onChange}
                    maxFiles={1}
                    bucket="avatars"
                    itemClassName="w-24 h-24 rounded-full"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="full_name"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                    <Input placeholder="John Doe" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                    <Input placeholder="john@example.com" type="email" {...field} disabled={!!initialData} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl>
                    <Input placeholder="+91 9876543210" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            
            <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Role</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    <SelectItem value="customer">Customer</SelectItem>
                    <SelectItem value="seller">Seller</SelectItem>
                    <SelectItem value="blogger">Blogger</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <FormField
            control={form.control}
            name="wallet_balance"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Wallet Balance</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="0.00" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />

            <FormField
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm mt-8">
                  <div className="space-y-0.5">
                    <FormLabel>Active Status</FormLabel>
                    <FormDescription>
                      Disable to suspend this user
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
        </div>

        {!initialData && (
            <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                    <Input placeholder="******" type="password" {...field} />
                </FormControl>
                <FormDescription>Required for creating a login account.</FormDescription>
                <FormMessage />
                </FormItem>
            )}
            />
        )}

        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Update Customer" : "Create Customer"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
