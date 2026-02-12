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
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function ProductAdvanced() {
  const form = useFormContext()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Advanced</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField
          control={form.control}
          name="purchase_note"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Purchase Note</FormLabel>
              <FormControl>
                <Textarea placeholder="Note to send to customer after purchase..." {...field} />
              </FormControl>
              <FormDescription>
                Optional note to send to the customer after purchase.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="menu_order"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Menu Order</FormLabel>
              <FormControl>
                <Input type="number" {...field} value={field.value} onChange={e => field.onChange(e.target.valueAsNumber)} />
              </FormControl>
              <FormDescription>
                Custom ordering position.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  )
}
