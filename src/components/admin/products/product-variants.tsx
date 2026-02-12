"use client"

import { useFormContext } from "react-hook-form"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormDescription,
} from "@/components/ui/form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { VariantManager } from "@/components/products/variant-manager"

interface ProductVariantsProps {
  attributes: any
  setAttributes: any
  variants: any
  setVariants: any
  globalAttributes: any
  basePrice?: number
  slug?: string
}

export function ProductVariants({
  attributes,
  setAttributes,
  variants,
  setVariants,
  globalAttributes,
  basePrice = 0,
  slug = ''
}: ProductVariantsProps) {
  const form = useFormContext()
  const hasVariants = form.watch('has_variants')

  return (
    <Card>
      <CardHeader>
        <CardTitle>Variants</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        {hasVariants ? (
             <VariantManager 
                attributes={attributes}
                setAttributes={setAttributes}
                variants={variants}
                setVariants={setVariants}
                globalAttributes={globalAttributes}
                basePrice={basePrice}
                slug={slug}
            />
        ) : (
            <p className="text-sm text-muted-foreground">Enable variants to add options like Size or Color.</p>
        )}
       
      </CardContent>
    </Card>
  )
}
