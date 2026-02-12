"use client"

import { useState, useEffect, useMemo } from "react"
import { useFormContext } from "react-hook-form"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { MarkdownEditor } from "@/components/ui/markdown-editor"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MediaUpload } from "@/components/admin/media-upload"
import { Button } from "@/components/ui/button"
import { slugify } from "@/lib/utils"

interface ProductGeneralProps {
  categories: { id: string; name: string; parent_id?: string | null }[]
}

export function ProductGeneral({ categories }: ProductGeneralProps) {
  const form = useFormContext()
  const name = form.watch("name")

  // Auto-generate slug if not manually edited
  // We use keyup/change on name to trigger this
  // However, linking it via useEffect is cleaner but needs care not to overwrite if user typed in slug
  // Strategy: If slug is empty OR slug was previously auto-generated (we can't track that easily without state),
  // simplest is using the 'touched' state.

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    form.setValue("name", e.target.value)
    // Only auto-generate if slug hasn't been touched yet
    if (!form.formState.touchedFields.slug) {
      form.setValue("slug", slugify(e.target.value))
    }
  }

  const handleSlugBlur = () => {
    const currentSlug = form.getValues("slug")
    if (currentSlug) {
      form.setValue("slug", slugify(currentSlug))
    }
  }

  // --- Category Logic ---
  const currentCategoryId = form.watch("category_id")
  const [selectedMainCategoryId, setSelectedMainCategoryId] = useState<string | null>(null)

  // Split categories
  const mainCategories = useMemo(() => categories.filter(c => !c.parent_id), [categories])
  const subCategories = useMemo(() => categories.filter(c => c.parent_id), [categories])

  // Initial load: resolve main category from current sub-category
  useEffect(() => {
      if (currentCategoryId && !selectedMainCategoryId) {
          const currentCat = categories.find(c => c.id === currentCategoryId)
          if (currentCat) {
              if (currentCat.parent_id) {
                  setSelectedMainCategoryId(currentCat.parent_id)
              } else {
                  // It's a main category
                  setSelectedMainCategoryId(currentCat.id)
              }
          }
      }
  }, [currentCategoryId, categories, selectedMainCategoryId])

  // Get sub-categories for the selected main category
  const filteredSubCategories = useMemo(() => {
     if (!selectedMainCategoryId) return []
     return subCategories.filter(c => c.parent_id === selectedMainCategoryId)
  }, [selectedMainCategoryId, subCategories])

  const handleMainCategoryChange = (mainId: string) => {
      setSelectedMainCategoryId(mainId)
      
      // Check if this main category has children
      const hasChildren = subCategories.some(c => c.parent_id === mainId)
      
      if (hasChildren) {
          // If it has children, reset the actual category_id so user MUST select a sub-category
          form.setValue("category_id", null, { shouldDirty: true })
      } else {
          // If no children (leaf parent), this IS the category
          form.setValue("category_id", mainId, { shouldDirty: true })
      }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        {/* ... header content ... */}
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Name</FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g., Luxury Oversized Tee"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e)
                    if (!form.formState.touchedFields.slug) {
                      form.setValue("slug", slugify(e.target.value), { shouldValidate: true })
                    }
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <FormField
            control={form.control}
            name="is_active"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                <div className="space-y-0.5">
                  <FormLabel>Active (Publish)</FormLabel>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
<<<<<<< HEAD
          <FormField
            control={form.control}
            name="is_featured"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                <div className="space-y-0.5">
                  <FormLabel>Featured</FormLabel>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
=======

            <FormField
              control={form.control}
              name="is_featured"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>Featured</FormLabel>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
>>>>>>> origin/riyas
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <FormItem>
                <FormLabel>Main Category</FormLabel>
                <Select 
                    value={selectedMainCategoryId || ""} 
                    onValueChange={handleMainCategoryChange}
                >
                <FormControl>
                    <SelectTrigger>
                    <SelectValue placeholder="Select Main Category" />
                    </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {mainCategories.map((category) => (
<<<<<<< HEAD
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
=======
                    <SelectItem key={category.id} value={category.id}>
                        {category.name}
                    </SelectItem>
>>>>>>> origin/riyas
                    ))}
                </SelectContent>
                </Select>
            </FormItem>
        
            <FormField
                control={form.control}
                name="category_id"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>Sub Category</FormLabel>
                    <Select 
                        onValueChange={field.onChange} 
                        value={field.value || ""}
                        disabled={!selectedMainCategoryId || filteredSubCategories.length === 0}
                    >
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder={
                            !selectedMainCategoryId 
                                ? "Select Main Category first" 
                                : filteredSubCategories.length === 0 
                                    ? "No sub-categories" 
                                    : "Select Sub Category"
                        } />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {filteredSubCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                            {category.name}
                        </SelectItem>
                        ))}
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
            name="slug"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Slug</FormLabel>
                <FormControl>
                    <div className="relative">
                        <Input 
                            placeholder="product-slug" 
                            {...field} 
                            onBlur={(e) => {
                                field.onBlur()
                                if (e.target.value) {
                                    form.setValue("slug", slugify(e.target.value), { shouldValidate: true })
                                }
                            }}
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 text-xs bg-gray-100 text-muted-foreground hover:text-foreground"
                            onClick={() => form.setValue("slug", slugify(form.getValues("name")), { shouldValidate: true, shouldDirty: true })}
                        >
                            Generate
                        </Button>
                    </div>
<<<<<<< HEAD
=======

>>>>>>> origin/riyas
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="short_description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Short Description</FormLabel>
                <FormControl>
                  <Input placeholder="Brief summary..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Long Description</FormLabel>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Markdown supported</span>
              </div>
              <FormControl>
                <MarkdownEditor
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Detailed product description using Markdown..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="size_guide_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Size Guide</FormLabel>
              <FormControl>
                {/* We use MediaUpload but restricted to 1 file and treat it as string */}
                <MediaUpload
                  value={field.value ? [field.value] : []}
                  onChange={(urls) => field.onChange(urls[0] || '')}
                  maxFiles={1}
                  bucket="assets" // Using assets bucket for guides
                  folderName="size-guides"
                  compact={true}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="card_images"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Product Card Images (Hover Effect)</FormLabel>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">Min 1, Max 2</span>
              </div>
              <FormControl>
                <MediaUpload
                  value={field.value || []}
                  onChange={(urls) => field.onChange(urls)}
                  maxFiles={2}
                  bucket="product-gallery"
                  folderName="card-images"
                />
              </FormControl>
              <p className="text-xs text-muted-foreground">
                Upload 1 or 2 images. First image is default, second image (optional) is shown on hover in product cards.
              </p>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  )
}
