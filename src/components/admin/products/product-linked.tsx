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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProductPicker } from "@/components/admin/product-picker"

export function ProductLinked() {
  const form = useFormContext()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Linked Products</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField
          control={form.control}
          name="upsell_ids"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Upsells</FormLabel>
              <FormControl>
                <div className="border rounded-md p-2">
                    <ProductPicker
                    selectedIds={field.value || []}
                    onChange={field.onChange}
                    placeholder="Select upsell products..."
                    />
                </div>
              </FormControl>
              <FormDescription>
                Products you recommend instead of the current viewed product (e.g., more profitable or better quality).
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="cross_sell_ids"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Cross-sells</FormLabel>
              <FormControl>
                <div className="border rounded-md p-2">
                    <ProductPicker
                    selectedIds={field.value || []}
                    onChange={field.onChange}
                    placeholder="Select cross-sell products..."
                    />
                </div>
              </FormControl>
              <FormDescription>
                Products promoted in the cart based on the current product.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  )
}
