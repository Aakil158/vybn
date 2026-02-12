"use client"

import { useFormContext } from "react-hook-form"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { MediaUpload } from "@/components/admin/media-upload"

export function ProductMedia() {
  const form = useFormContext()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Media</CardTitle>
        <CardDescription>
            Upload product images. The first image will be used as the thumbnail.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FormField
          control={form.control}
          name="images"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <MediaUpload
                  value={field.value || []}
                  onChange={field.onChange}
                  maxFiles={10}
                  bucket="product-gallery"
                  folderName={form.watch('name')}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  )
}
