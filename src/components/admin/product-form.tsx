"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { createProduct, updateProduct, saveVariants, getCategories, saveProductMedia } from '@/lib/services/products'
import { getAttributes, Attribute } from '@/lib/services/attributes'
import { Form } from '@/components/ui/form'
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import { Product } from '@/lib/types/product'
import { toast } from 'sonner' // Assuming sonner is used for toasts

// Sub-components
import { ProductHeader } from './products/product-header'
import { ProductGeneral } from './products/product-general'
import { ProductMedia } from './products/product-media'
import { ProductPricing } from './products/product-pricing'
import { ProductInventory } from './products/product-inventory'
import { ProductVariants } from './products/product-variants'
import { ProductSeo } from './products/product-seo'
import { ProductLinked } from './products/product-linked'
import { ProductAdvanced } from './products/product-advanced'

// Schema Definition (kept same as before, simplified for brevity here but should match full schema)
const productSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    slug: z.string().min(2, "Slug is required"),
    sku: z.string().optional(),
    base_price: z.coerce.number().min(0, "Base price must be positive"),
    selling_price: z.coerce.number().min(0, "Selling price must be positive"),
    cost_price: z.coerce.number().min(0).optional().default(0),
    stock_quantity: z.coerce.number().min(0),
    description: z.string().optional(),
    short_description: z.string().optional(),
    is_active: z.boolean().default(true),
    is_featured: z.boolean().default(false),
    has_variants: z.boolean().default(false),
    barcode: z.string().optional(),
    low_stock_threshold: z.coerce.number().optional(),
    track_inventory: z.boolean().default(true),
    weight: z.coerce.number().optional(),
    dimensions: z.object({
        length: z.coerce.number().optional(),
        width: z.coerce.number().optional(),
        height: z.coerce.number().optional(),
    }).optional(),
    tax_rate: z.coerce.number().min(0).max(100).default(0),
    hsn_code: z.string().optional(),
    seo_title: z.string().optional(),
    seo_description: z.string().optional(),
    seo_keywords: z.string().optional(),
    category_id: z.string().nullable().optional(),
    upsell_ids: z.array(z.string()).optional(),
    cross_sell_ids: z.array(z.string()).optional(),
    purchase_note: z.string().optional(),
    menu_order: z.preprocess((val) => Number(val), z.number().int().nonnegative().optional()),
    size_guide_url: z.string().optional(),
    images: z.array(z.string()).optional(),
    card_images: z.array(z.string()).min(1, "At least 1 card image is required").max(2, "Maximum 2 card images allowed").optional()
}).refine(data => data.selling_price <= data.base_price, {
    message: "Selling price cannot be greater than MRP (Base Price)",
    path: ["selling_price"]
})

type ProductFormValues = z.infer<typeof productSchema>

interface ProductFormProps {
    initialData?: Product
}

export function ProductForm({ initialData }: ProductFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    // Variant State
    const [attributes, setAttributes] = useState<Record<string, string[]>>({})
    const [variants, setVariants] = useState<any[]>([])
    const [globalAttributes, setGlobalAttributes] = useState<Attribute[]>([])

    // Meta State
    const [categories, setCategories] = useState<any[]>([])

    useEffect(() => {
        async function loadData() {
            try {
                const [cats, attrs] = await Promise.all([
                    getCategories(),
                    getAttributes()
                ])
                setCategories(cats || [])
                setGlobalAttributes(attrs || [])
            } catch (error) {
                console.error("Failed to load initial data", error)
            }
        }
        loadData()
    }, [])

    // Initialize Variants from Data
    useEffect(() => {
        if (initialData?.variants && initialData.variants.length > 0) {
            setVariants(initialData.variants)

            // Reverse engineer attributes map
            const attrs: Record<string, Set<string>> = {}
            initialData.variants.forEach(v => {
                Object.entries(v.variant_attributes).forEach(([key, val]) => {
                    if (!attrs[key]) attrs[key] = new Set()
                    
                    // Handle object values (like color)
                    if (typeof val === 'object' && val !== null && 'name' in val) {
                        attrs[key].add((val as any).name)
                    } else {
                        attrs[key].add(String(val))
                    }
                })
            })

            // Populate variant images from product_media if available
            // We need to map media items that have a variant_id to the corresponding variant
            const variantsWithImages = initialData.variants.map(v => ({
                ...v,
                images: initialData.images
                    ? initialData.images.filter(img => img.variant_id === v.id).map(img => img.url)
                    : []
            }))

            setVariants(variantsWithImages)

            const parsedAttrs: Record<string, string[]> = {}
            Object.entries(attrs).forEach(([k, v]) => {
                parsedAttrs[k] = Array.from(v)
            })
            setAttributes(parsedAttrs)
        }
    }, [initialData])

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema) as any,
        defaultValues: {
            name: initialData?.name || '',
            slug: initialData?.slug || '',
            sku: initialData?.sku || '',
            base_price: initialData?.base_price || 0,
            selling_price: initialData?.selling_price || 0,
            stock_quantity: initialData?.stock_quantity || 0,
            description: initialData?.description || initialData?.long_description || '',
            short_description: initialData?.short_description || '',
            is_active: initialData?.is_active ?? true,
            is_featured: initialData?.is_featured ?? false,
            has_variants: initialData?.has_variants || false,
            barcode: initialData?.barcode || '',
            low_stock_threshold: initialData?.low_stock_threshold || 10,
            track_inventory: initialData?.track_inventory ?? true,
            weight: initialData?.weight || 0,
            dimensions: initialData?.dimensions as any || { length: 0, width: 0, height: 0 },
            tax_rate: initialData?.tax_rate || 0,
            hsn_code: initialData?.hsn_code || '',
            cost_price: initialData?.cost_price || 0,
            seo_title: initialData?.seo_title || '',
            seo_description: initialData?.seo_description || '',
            seo_keywords: initialData?.seo_keywords || '',
            category_id: initialData?.category_id || null,
            upsell_ids: initialData?.upsell_ids || [],
            cross_sell_ids: initialData?.cross_sell_ids || [],
            purchase_note: initialData?.purchase_note || '',
            menu_order: initialData?.menu_order || 0,

            images: initialData?.images?.filter(img => !img.variant_id).map(img => img.url) || [],
            card_images: initialData?.card_images || []
        }
    })

    // Watch for changes in has_variants to toggle tabs
    const hasVariants = form.watch('has_variants')

    async function onSubmit(data: ProductFormValues) {
        try {
            setLoading(true)

            const payload: any = {
                ...data,
                category_id: data.category_id || null,
                // Ensure variants flag matches form state (though it's in data, being explicit helps)
                has_variants: data.has_variants,
                barcode: data.barcode || null, // Fix: Send null instead of empty string to avoid unique constraint error
                long_description: data.description, // Map description to long_description
                description: undefined, // Remove description from payload to avoid schema error
                images: undefined, // Remove images from payload as it is handled separately via product_media
                card_images: undefined // Remove card_images from payload (not a DB column)
            }

            let productId = initialData?.id
            let savedVariants: any[] = []

            if (initialData) {
                await updateProduct(initialData.id, payload)
                toast.success("Product updated successfully")
            } else {
                const newProduct = await createProduct(payload)
                productId = newProduct.id
                toast.success("Product created successfully")
            }

            // Handle Variants
            if (data.has_variants && variants.length > 0 && productId) {
                // Validate SKUs
                const skus = variants.map(v => v.sku)
                const uniqueSkus = new Set(skus)
                if (skus.length !== uniqueSkus.size) {
                    throw new Error("Duplicate SKUs found in variants. Please ensure all variants have unique SKUs.")
                }
                if (skus.some(s => !s)) {
                    throw new Error("Some variants are missing SKUs. Please ensure all variants have SKUs.")
                }

                savedVariants = await saveVariants(productId, variants) || []
            }

            // Final validation for variant prices if needed (redundant if UI prevents it but good for safety)
            if (data.has_variants) {
                variants.forEach((v, i) => {
                    if (v.selling_price > v.base_price) {
                        throw new Error(`Variant ${i + 1} has a selling price higher than its MRP.`)
                    }
                })
            }

            // Handle Media - Only save media if NOT a variable product (or if we decide to keep main media for variable products)
            // The user requested to hide media tab for variable products, implying logic is handled in variants.
            // However, usually there is a main product image. 
            // STRICT INTERPRETATION: If has_variants is true, we might skip saving main product images IF the tab is hidden and user can't edit them.
            // BUT, we should probably keep existing images if they exist. 
            // For now, we'll save whatever is in data.images, which might be empty if tab is hidden and new product.

            // Combine card_images (priority) and other images
            const allImages = [
                ...(data.card_images || []),
                ...(data.images || []).filter(img => !(data.card_images || []).includes(img))
            ]

            const mediaItems = allImages.map((url, index) => ({
                url,
                variant_id: undefined,
                position: index,
                is_featured: index === 0,
                media_type: 'image' as const
            }))

            console.log('📸 [DEBUG] Base product images:', mediaItems)

            // Associate media with variants if applicable
            if (savedVariants.length > 0) {
                console.log('📸 [DEBUG] Processing variant images for', savedVariants.length, 'variants')

                variants.forEach(variant => {
                    if (variant.images && variant.images.length > 0) {
                        const saved = savedVariants.find(sv =>
                            JSON.stringify(sv.variant_attributes) === JSON.stringify(variant.variant_attributes)
                        )
                        if (saved) {
                            console.log(`📸 [DEBUG] Found saved variant ${saved.id}, adding ${variant.images.length} images`)

                            variant.images.forEach((url: string, idx: number) => {
                                // Check if this image URL already exists in mediaItems to avoid duplicates
                                const alreadyExists = mediaItems.some(item => item.url === url && item.variant_id === saved.id)
                                if (!alreadyExists) {
                                    mediaItems.push({
                                        url: url,
                                        variant_id: saved.id,
                                        position: 100 + idx, // Appended to end or handled by logic
                                        is_featured: false,
                                        media_type: 'image'
                                    })
                                    console.log(`📸 [DEBUG] Added variant image: ${url}`)
                                } else {
                                    console.log(`📸 [DEBUG] Skipped duplicate image: ${url}`)
                                }
                            })
                        }
                    }
                })
            }

            console.log('📸 [DEBUG] Final mediaItems to save:', JSON.stringify(mediaItems, null, 2))

            if (productId) {
                console.log('📸 [DEBUG] Calling saveProductMedia for product:', productId)
                await saveProductMedia(productId, mediaItems as any[])
                console.log('📸 [DEBUG] saveProductMedia completed')
            }

            router.push('/admin/products')
            router.refresh()
        } catch (error) {
            console.error('❌ [ERROR] onSubmit failed:', error)
            toast.error(error instanceof Error ? error.message : "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                <ProductHeader
                    loading={loading}
                    isEditing={!!initialData}
                    onSave={form.handleSubmit(onSubmit)}
                    productSlug={initialData?.slug}
                />

                <div className="space-y-8">
                    <div className="bg-card p-4 rounded-lg border shadow-sm flex items-center justify-between">
                        <div>
                            <h3 className="font-semibold">Product Type</h3>
                            <p className="text-sm text-muted-foreground">Select current product type</p>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Tabs
                                value={hasVariants ? 'variable' : 'simple'}
                                onValueChange={(val) => form.setValue('has_variants', val === 'variable')}
                                className="w-[400px]"
                            >
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="simple">Simple Product</TabsTrigger>
                                    <TabsTrigger value="variable">Variable Product</TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </div>
                    </div>

                    <Tabs defaultValue="general" className="w-full">
                        <TabsList className="w-full justify-start overflow-x-auto">
                            <TabsTrigger value="general">General</TabsTrigger>
                            {/* Hide Media, Pricing, Inventory for Variable Products */}
                            {!hasVariants && <TabsTrigger value="media">Media</TabsTrigger>}
                            {!hasVariants && <TabsTrigger value="pricing">Pricing</TabsTrigger>}
                            {!hasVariants && <TabsTrigger value="inventory">Inventory</TabsTrigger>}

                            {/* Only show Variants for Variable Products */}
                            {hasVariants && <TabsTrigger value="variants">Variations</TabsTrigger>}

                            <TabsTrigger value="linked">Linked Products</TabsTrigger>
                            <TabsTrigger value="seo">SEO</TabsTrigger>
                            <TabsTrigger value="advanced">Advanced</TabsTrigger>
                        </TabsList>

                        <div className="mt-4">
                            <TabsContent value="general" className="space-y-6">
                                <ProductGeneral categories={categories} />
                            </TabsContent>

                            {!hasVariants && (
                                <TabsContent value="media" className="space-y-6">
                                    <ProductMedia />
                                </TabsContent>
                            )}

                            {!hasVariants && (
                                <TabsContent value="pricing" className="space-y-6">
                                    <ProductPricing />
                                </TabsContent>
                            )}

                            {!hasVariants && (
                                <TabsContent value="inventory" className="space-y-6">
                                    <ProductInventory />
                                </TabsContent>
                            )}

                            {hasVariants && (
                                <TabsContent value="variants" className="space-y-6">
                                    <ProductVariants
                                        attributes={attributes}
                                        setAttributes={setAttributes}
                                        variants={variants}
                                        setVariants={setVariants}
                                        globalAttributes={globalAttributes}
                                        basePrice={form.watch('selling_price') || form.watch('base_price') || 0}
                                        slug={form.watch('slug')}
                                    />
                                </TabsContent>
                            )}

                            <TabsContent value="linked" className="space-y-6">
                                <ProductLinked />
                            </TabsContent>

                            <TabsContent value="seo" className="space-y-6">
                                <ProductSeo />
                            </TabsContent>

                            <TabsContent value="advanced" className="space-y-6">
                                <ProductAdvanced />
                            </TabsContent>
                        </div>
                    </Tabs>
                </div>

            </form>
        </Form>
    )
}
