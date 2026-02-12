"use client"

import { useFormContext } from "react-hook-form"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function ProductPricing() {
  const form = useFormContext()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pricing</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="base_price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Regular Price (₹)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" {...field} value={field.value} onChange={e => field.onChange(e.target.valueAsNumber)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="selling_price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sale Price (₹)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" {...field} value={field.value} onChange={e => field.onChange(e.target.valueAsNumber)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4 border-t pt-4">
             <FormField
                control={form.control}
                name="cost_price"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Cost Price (₹)</FormLabel>
                    <FormControl>
                    <Input type="number" step="0.01" {...field} value={field.value} onChange={e => field.onChange(e.target.valueAsNumber)} />
                    </FormControl>
                    <FormDescription>Customers won't see this.</FormDescription>
                    <FormMessage />
                </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="tax_rate"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Tax Rate (%)</FormLabel>
                    <FormControl>
                    <Input type="number" step="0.01" {...field} value={field.value} onChange={e => field.onChange(e.target.valueAsNumber)} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
                )}
            />
        </div>
      </CardContent>
    </Card>
  )
}
