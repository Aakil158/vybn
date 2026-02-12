"use client"

import { useState } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { HomeSection, createHomeSection, updateHomeSection } from "@/lib/services/home-sections"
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
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { MediaPicker } from "@/components/ui/media-picker"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, GripVertical, Trash2, Loader2, ImageIcon, Video, X, Smartphone, Monitor, ArrowUp, ArrowDown, ShoppingBag } from "lucide-react"
import Image from "next/image"
import { ProductPicker } from "./ProductPicker"

const showcaseItemSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required"),
  image: z.string().min(1, "Image is required"),
  video: z.string().optional(),
})

const featuredProductItemSchema = z.object({
  product_slug: z.string().min(1, "Product slug is required"),
})

const sectionSchema = z.object({
  section_type: z.enum(["hero", "content", "category_showcase", "featured_products"]),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  cta_text: z.string().optional(),
  cta_link: z.string().optional(),
  image_url: z.array(z.string()).optional().default([]),
  mobile_image_url: z.array(z.string()).optional().default([]),
  video_url: z.string().optional(),
  mobile_video_url: z.string().optional(),
  alignment: z.enum(["left", "center", "right"]),
  aspect_ratio: z.enum(["landscape", "portrait"]),
  active: z.boolean().default(true),
  showcase_items: z.array(showcaseItemSchema).max(6, "Maximum 6 items allowed").optional().default([]),
  featured_products: z.array(featuredProductItemSchema).optional().default([]),
}).superRefine((data, ctx) => {
  if (data.section_type === 'featured_products') {
    if ((data.featured_products?.length || 0) < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Must have at least 3 products",
        path: ["featured_products"],
      })
    }
    if ((data.featured_products?.length || 0) > 6) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Maximum 6 items allowed",
        path: ["featured_products"],
      })
    }
  }
})

type SectionFormValues = z.infer<typeof sectionSchema>

interface HomeSectionFormProps {
  initialData?: HomeSection | null
  onSuccess?: (section: HomeSection) => void
}

export function HomeSectionForm({ initialData, onSuccess }: HomeSectionFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<SectionFormValues>({
    resolver: zodResolver(sectionSchema) as any,
    defaultValues: {
      section_type: initialData?.section_type || "content",
      title: initialData?.title || "",
      subtitle: initialData?.subtitle || "",
      cta_text: initialData?.cta_text || "",
      cta_link: initialData?.cta_link || "",
      image_url: initialData?.image_url ? [initialData.image_url] : [],
      mobile_image_url: initialData?.mobile_image_url ? [initialData.mobile_image_url] : [],
      video_url: initialData?.video_url || "",
      mobile_video_url: initialData?.mobile_video_url || "",
      alignment: initialData?.alignment || "center",
      aspect_ratio: initialData?.aspect_ratio || "landscape",
      active: initialData?.active ?? true,
      showcase_items: initialData?.section_type === 'category_showcase' ? initialData.content_data || [] : [],
      featured_products: initialData?.section_type === 'featured_products' ? initialData.content_data || [] : [],
    },
  })

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: "showcase_items"
  })

  const { fields: productFields, append: appendProduct, remove: removeProduct, move: moveProduct } = useFieldArray({
    control: form.control,
    name: "featured_products"
  })

  const sectionType = form.watch("section_type")

  async function onSubmit(data: SectionFormValues) {
    try {
      setLoading(true)
      let section: HomeSection

      const { showcase_items, featured_products, ...rest } = data
      const payload = {
          ...rest,
          image_url: data.image_url && data.image_url.length > 0 ? data.image_url[0] : "",
          mobile_image_url: data.mobile_image_url && data.mobile_image_url.length > 0 ? data.mobile_image_url[0] : undefined,
          content_data: data.section_type === 'category_showcase' 
              ? data.showcase_items 
              : data.section_type === 'featured_products' 
                  ? data.featured_products 
                  : undefined
      }

      if (initialData) {
        section = await updateHomeSection(initialData.id, payload)
        toast.success("Section updated successfully")
      } else {
        section = await createHomeSection(payload)
        toast.success("Section created successfully")
      }

      onSuccess?.(section)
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
          name="section_type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Section Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="hero">Hero (Full Screen)</SelectItem>
                  <SelectItem value="content">Content Banner</SelectItem>
                  <SelectItem value="category_showcase">Category Showcase</SelectItem>
                  <SelectItem value="featured_products">Featured Products (Grid)</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Generic Fields - Hide for Featured Products */ }
        {sectionType !== 'featured_products' && (
          <>
            {sectionType === 'category_showcase' && (
                <div className="space-y-4 border rounded-lg p-4 bg-muted/50">
                <div className="flex items-center justify-between">
                    <Label className="text-base font-bold">Showcase Items ({fields.length}/6)</Label>
                    <Button 
                        type="button" 
                        variant="outline" 
                        size="sm"
                        disabled={fields.length >= 6}
                        onClick={() => append({ name: "", slug: "", image: "", video: "" })}
                    >
                        <Plus className="h-4 w-4 mr-2" /> Add Item
                    </Button>
                </div>

                <div className="space-y-4">
                    {fields.map((field, index) => (
                        <Card key={field.id} className="relative group bg-background shadow-sm border-muted">
                            <CardContent className="p-4 space-y-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="flex bg-muted rounded-md border">
                                        <Button 
                                            type="button" 
                                            variant="ghost" 
                                            size="icon" 
                                            className="h-6 w-6 rounded-r-none" 
                                            disabled={index === 0}
                                            onClick={() => move(index, index - 1)}
                                        >
                                            <ArrowUp className="h-3 w-3" />
                                        </Button>
                                        <div className="w-px bg-border" />
                                        <Button 
                                            type="button" 
                                            variant="ghost" 
                                            size="icon" 
                                            className="h-6 w-6 rounded-l-none" 
                                            disabled={index === fields.length - 1}
                                            onClick={() => move(index, index + 1)}
                                        >
                                            <ArrowDown className="h-3 w-3" />
                                        </Button>
                                    </div>
                                    <Badge variant="outline">Item {index + 1}</Badge>
                                    <div className="flex-1" />
                                    <Button 
                                        type="button" 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => remove(index)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name={`showcase_items.${index}.name`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Category Name</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Hoodies" {...field} className="h-8 text-xs" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name={`showcase_items.${index}.slug`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Category Slug</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="hoodies" {...field} className="h-8 text-xs" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name={`showcase_items.${index}.image`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Background Image</FormLabel>
                                                <div className="flex gap-2">
                                                    <MediaPicker 
                                                        initialBucket="assets"
                                                        onSelect={(urls) => field.onChange(urls[0])}
                                                        trigger={
                                                            <Button type="button" variant="outline" size="sm" className="h-8 flex-shrink-0">
                                                                <ImageIcon className="h-3 w-3 mr-1" /> Pick
                                                            </Button>
                                                        }
                                                    />
                                                    <Input {...field} placeholder="Image URL" className="h-8 text-xs" />
                                                </div>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name={`showcase_items.${index}.video`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-xs">Background Video (Opt)</FormLabel>
                                                <div className="flex gap-2">
                                                    <MediaPicker 
                                                        initialBucket="assets"
                                                        onSelect={(urls) => field.onChange(urls[0])}
                                                        trigger={
                                                            <Button type="button" variant="outline" size="sm" className="h-8 flex-shrink-0">
                                                                <Video className="h-3 w-3 mr-1" /> Pick
                                                            </Button>
                                                        }
                                                    />
                                                    <Input {...field} placeholder="Video URL" className="h-8 text-xs" />
                                                </div>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                    {fields.length === 0 && (
                        <div className="text-center py-6 text-sm text-muted-foreground italic bg-background rounded-lg border border-dashed">
                            No items added yet. Click "Add Item" to start.
                        </div>
                    )}
                </div>
            </div>
            )}
          </>
        )}

        {/* Featured Products Configuration */}
        {sectionType === 'featured_products' && (
            <div className="bg-muted/50 p-4 rounded-lg border space-y-4 mb-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                            <ShoppingBag className="h-5 w-5 text-primary" />
                            <h3 className="font-semibold">Featured Products Grid (3-6 Items)</h3>
                    </div>
                    {productFields.length < 6 && (
                        <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={() => appendProduct({ product_slug: "" })}
                        >
                            <Plus className="h-4 w-4 mr-2" /> Add Product
                        </Button>
                    )}
                </div>
                
                <div className="space-y-2">
                    {productFields.map((field, index) => (
                          <div key={field.id} className="flex gap-2 items-start">
                             <div className="flex bg-muted rounded-md border h-10">
                                <Button 
                                    type="button" 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-10 w-8 rounded-r-none" 
                                    disabled={index === 0}
                                    onClick={() => moveProduct(index, index - 1)}
                                >
                                    <ArrowUp className="h-3 w-3" />
                                </Button>
                                <div className="w-px bg-border" />
                                <Button 
                                    type="button" 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-10 w-8 rounded-l-none" 
                                    disabled={index === productFields.length - 1}
                                    onClick={() => moveProduct(index, index + 1)}
                                >
                                    <ArrowDown className="h-3 w-3" />
                                </Button>
                            </div>

                            <FormField
                                control={form.control}
                                name={`featured_products.${index}.product_slug`}
                                render={({ field }) => (
                                    <FormItem className="flex-1">
                                        <FormControl>
                                            <ProductPicker 
                                                value={field.value} 
                                                onChange={field.onChange} 
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeProduct(index)}
                                className="text-destructive h-10 w-10"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                    ))}
                    {productFields.length === 0 && (
                          <p className="text-sm text-muted-foreground italic">Add at least 3 products.</p>
                    )}
                      {form.formState.errors.featured_products && (
                          <p className="text-sm font-medium text-destructive">{form.formState.errors.featured_products.message}</p>
                    )}
                </div>


            </div>
        )}

        {/* Standard Fields for Non-Featured Products (Title, Images, CTA, etc.) */}
        <div className="space-y-4">
            {sectionType !== 'featured_products' && (
                <Tabs defaultValue="desktop" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-4">
                    <TabsTrigger value="desktop" className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" /> Desktop
                    </TabsTrigger>
                    <TabsTrigger value="mobile" className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4" /> Mobile
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="desktop" className="space-y-4">
                    <FormField
                        control={form.control}
                        name="image_url"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Desktop Background Image</FormLabel>
                            <div className="space-y-4">
                                {field.value && field.value.length > 0 ? (
                                <div className="relative w-full aspect-video rounded-lg overflow-hidden border bg-muted group">
                                    <Image 
                                    src={field.value[0]} 
                                    alt="Preview" 
                                    fill 
                                    className="object-cover"
                                    />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                        <MediaPicker 
                                            initialBucket="assets"
                                            onSelect={(urls) => field.onChange(urls)}
                                            trigger={
                                                <Button type="button" variant="secondary" size="sm">Change Image</Button>
                                            }
                                        />
                                        <Button 
                                            type="button"
                                            variant="destructive" 
                                            size="icon" 
                                            className="h-8 w-8"
                                            onClick={() => field.onChange([])}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                                ) : (
                                <MediaPicker 
                                    initialBucket="assets"
                                    onSelect={(urls) => field.onChange(urls)}
                                    trigger={
                                    <Button type="button" variant="outline" className="w-full h-32 border-dashed flex flex-col gap-2 hover:border-primary/50 hover:bg-primary/5 transition-all">
                                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                                        <span className="text-sm font-medium">Select Desktop Background</span>
                                    </Button>
                                    }
                                />
                                )}
                                <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Or Enter URL</Label>
                                    <Input 
                                        value={field.value[0] || ""}
                                        onChange={(e) => field.onChange([e.target.value])}
                                        placeholder="https://..."
                                        className="h-8 text-xs"
                                    />
                                </div>
                            </div>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

                    {sectionType === 'hero' && (
                        <FormField
                        control={form.control}
                        name="video_url"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Desktop Video (Optional)</FormLabel>
                            <div className="space-y-4">
                                {field.value && (
                                    <div className="relative w-full aspect-video rounded-lg overflow-hidden border bg-muted group">
                                        <video src={field.value} className="w-full h-full object-cover" controls muted playsInline />
                                        <div className="absolute top-2 right-2">
                                            <Button 
                                                type="button"
                                                variant="destructive" 
                                                size="icon" 
                                                className="h-8 w-8"
                                                onClick={() => field.onChange("")}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                                <div className="flex gap-2">
                                    <MediaPicker 
                                        initialBucket="assets"
                                        onSelect={(urls) => field.onChange(urls[0])}
                                        trigger={
                                            <Button type="button" variant="outline" className="flex-1">
                                                <Video className="h-4 w-4 mr-2" />
                                                Select from Library
                                            </Button>
                                        }
                                    />
                                    <Input 
                                        placeholder="Or enter video URL" 
                                        {...field} 
                                        className="flex-[2]"
                                    />
                                </div>
                            </div>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    )}
                </TabsContent>

                <TabsContent value="mobile" className="space-y-4">
                    <FormField
                        control={form.control}
                        name="mobile_image_url"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Mobile Background Image (Optional)</FormLabel>
                            <div className="space-y-4">
                                {field.value && field.value.length > 0 ? (
                                <div className="relative w-full aspect-[9/16] max-w-[200px] mx-auto rounded-lg overflow-hidden border bg-muted group">
                                    <Image 
                                    src={field.value[0]} 
                                    alt="Mobile Preview" 
                                    fill 
                                    className="object-cover"
                                    />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                        <MediaPicker 
                                            initialBucket="assets"
                                            onSelect={(urls) => field.onChange(urls)}
                                            trigger={
                                                <Button type="button" variant="secondary" size="sm">Change</Button>
                                            }
                                        />
                                        <Button 
                                            type="button"
                                            variant="destructive" 
                                            size="icon" 
                                            className="h-8 w-8"
                                            onClick={() => field.onChange([])}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="absolute bottom-2 left-0 right-0 text-center">
                                        <Badge variant="secondary" className="bg-black/50 text-white border-none">MOBILE ONLY</Badge>
                                    </div>
                                </div>
                                ) : (
                                <MediaPicker 
                                    initialBucket="assets"
                                    onSelect={(urls) => field.onChange(urls)}
                                    trigger={
                                    <Button type="button" variant="outline" className="w-full h-32 border-dashed flex flex-col gap-2 hover:border-primary/50 hover:bg-primary/5 transition-all">
                                        <Smartphone className="h-8 w-8 text-muted-foreground" />
                                        <span className="text-sm font-medium">Select Mobile Background</span>
                                    </Button>
                                    }
                                />
                                )}
                                <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">Or Enter URL</Label>
                                    <Input 
                                        value={field.value[0] || ""}
                                        onChange={(e) => field.onChange([e.target.value])}
                                        placeholder="https://..."
                                        className="h-8 text-xs"
                                    />
                                </div>
                                <FormDescription>If not provided, the desktop background will be used.</FormDescription>
                            </div>
                            <FormMessage />
                            </FormItem>
                        )}
                    />

                    {sectionType === 'hero' && (
                        <FormField
                        control={form.control}
                        name="mobile_video_url"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Mobile Video (Optional)</FormLabel>
                            <div className="space-y-4">
                                {field.value && (
                                    <div className="relative w-full aspect-[9/16] max-w-[200px] mx-auto rounded-lg overflow-hidden border bg-muted group">
                                        <video src={field.value} className="w-full h-full object-cover" controls muted playsInline />
                                        <div className="absolute top-2 right-2">
                                            <Button 
                                                type="button"
                                                variant="destructive" 
                                                size="icon" 
                                                className="h-8 w-8"
                                                onClick={() => field.onChange("")}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                )}
                                <div className="flex gap-2">
                                    <MediaPicker 
                                        initialBucket="assets"
                                        onSelect={(urls) => field.onChange(urls[0])}
                                        trigger={
                                            <Button type="button" variant="outline" className="flex-1">
                                                <Video className="h-4 w-4 mr-2" />
                                                Select
                                            </Button>
                                        }
                                    />
                                    <Input 
                                        placeholder="Mobile Video URL" 
                                        {...field} 
                                        className="flex-[2]"
                                    />
                                </div>
                            </div>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    )}
                </TabsContent>
            </Tabs>
            )}

            <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                        <Input placeholder="New Arrivals" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="subtitle"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Subtitle</FormLabel>
                    <FormControl>
                        <Input placeholder="Fall Collection 2026" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="cta_text"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Button Text</FormLabel>
                    <FormControl>
                        <Input placeholder="Shop Now" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="cta_link"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Button Link</FormLabel>
                    <FormControl>
                        <Input placeholder="/products/new" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="alignment"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Text Alignment</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select alignment" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="left">Left</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="right">Right</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="aspect_ratio"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Aspect Ratio</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select ratio" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        <SelectItem value="landscape">Landscape</SelectItem>
                        <SelectItem value="portrait">Portrait</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
        </div>

        <FormField
          control={form.control}
          name="active"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
              <div className="space-y-0.5">
                <FormLabel>Active</FormLabel>
                <FormDescription>
                  Show this section on the home page.
                </FormDescription>
              </div>
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? "Update Section" : "Create Section"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
