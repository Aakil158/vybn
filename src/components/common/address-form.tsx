"use client"

import { useState } from "react"
import { useForm, UseFormReturn, Control } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2 } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Zod Schema for Address Validation
export const addressSchema = z.object({
  address_type: z.enum(['home', 'office', 'other']).default('home'),
  full_name: z.string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters")
    .regex(/^[a-zA-Z\s.'-]+$/, "Name can only contain letters, spaces, dots, apostrophes, and hyphens"),
  phone: z.string()
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  address_line1: z.string()
    .min(5, "Address Line 1 must be at least 5 characters")
    .max(100, "Address Line 1 must be at most 100 characters"),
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
  country: z.string().default("India"),
  is_default: z.boolean().default(false).optional(),
})

export type AddressFormValues = z.infer<typeof addressSchema>

interface AddressFieldsProps {
  control: Control<any>
  prefix?: string // e.g. "shippingAddressSnapshot."
  hideDefaultCheckbox?: boolean
  hideAddressType?: boolean
}

export function AddressFields({ control, prefix = "", hideDefaultCheckbox = false, hideAddressType = false }: AddressFieldsProps) {
  return (
    <>
      {!hideAddressType && (
        <FormField
          control={control}
          name={`${prefix}address_type`}
          render={({ field }) => (
            <FormItem className="mb-4">
              <FormLabel>Address Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select address type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="home">Home</SelectItem>
                  <SelectItem value="office">Office</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          control={control}
          name={`${prefix}full_name`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input 
                  placeholder="John Doe" 
                  maxLength={50}
                  {...field} 
                  onChange={(e) => {
                    // Allow only letters, spaces, dots, apostrophes, hyphens
                    const value = e.target.value.replace(/[^a-zA-Z\s.'\-]/g, '')
                    field.onChange(value)
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={`${prefix}phone`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input 
                  placeholder="9999999999" 
                  type="tel" 
                  maxLength={10}
                  {...field} 
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '')
                    field.onChange(value)
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={control}
        name={`${prefix}address_line1`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Address Line 1</FormLabel>
            <FormControl>
              <Input placeholder="Flat No, Building, Street" maxLength={100} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name={`${prefix}address_line2`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Address Line 2 (Optional)</FormLabel>
            <FormControl>
              <Input placeholder="Landmark, Area" maxLength={100} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          control={control}
          name={`${prefix}city`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>City</FormLabel>
              <FormControl>
                <Input 
                  placeholder="City" 
                  maxLength={50}
                  {...field} 
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^a-zA-Z\s.'\-]/g, '')
                    field.onChange(value)
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={`${prefix}state`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>State</FormLabel>
              <FormControl>
                <Input 
                  placeholder="State" 
                  maxLength={50}
                  {...field} 
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^a-zA-Z\s]/g, '')
                    field.onChange(value)
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          control={control}
          name={`${prefix}postal_code`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pincode</FormLabel>
              <FormControl>
                <Input 
                  placeholder="110001" 
                  maxLength={6}
                  {...field} 
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '')
                    field.onChange(value)
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name={`${prefix}country`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Country</FormLabel>
              <FormControl>
                <Input {...field} readOnly className="bg-muted" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {!hideDefaultCheckbox && (
        <FormField
          control={control}
          name={`${prefix}is_default`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>
                  Make this my default address
                </FormLabel>
              </div>
            </FormItem>
          )}
        />
      )}
    </>
  )
}

interface AddressFormProps {
  defaultValues?: Partial<AddressFormValues>
  onSubmit: (data: AddressFormValues) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
  loading?: boolean
}

export function AddressForm({ 
  defaultValues, 
  onSubmit, 
  onCancel, 
  submitLabel = "Save Address",
  loading = false
}: AddressFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema) as any,
    defaultValues: {
      address_type: defaultValues?.address_type || "home",
      full_name: defaultValues?.full_name || "",
      phone: defaultValues?.phone || "",
      address_line1: defaultValues?.address_line1 || "",
      address_line2: defaultValues?.address_line2 || "",
      city: defaultValues?.city || "",
      state: defaultValues?.state || "",
      postal_code: defaultValues?.postal_code || "",
      country: "India",
      is_default: defaultValues?.is_default || false,
    },
  })

  async function handleSubmit(data: AddressFormValues) {
    setIsSubmitting(true)
    try {
      await onSubmit(data)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 border p-6 rounded-md bg-card">
        <AddressFields control={form.control} />
        
        <div className="flex justify-end gap-3 pt-4">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel} disabled={loading || isSubmitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={loading || isSubmitting}>
            {(loading || isSubmitting) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  )
}
