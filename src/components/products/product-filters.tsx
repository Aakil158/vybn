'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Filter } from 'lucide-react'

import { Category } from '@/lib/services/categories'
import { Attribute } from '@/lib/services/attributes'
import { ColorBadge } from './color-badge'
import { VariationBadge } from './variation-badge'
import { cn } from '@/lib/utils'

interface ProductFiltersProps {
  categories: Category[]
  attributes: Attribute[]
}

export function ProductFilters({ categories = [], attributes = [] }: ProductFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  
  // Generic attributes state: Record<AttributeName, SelectedValues[]>
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {}
    // Initialize from URL searchParams
    attributes.forEach(attr => {
      // For backwards compatibility mapping 'colors' to 'Color' and 'sizes' to 'Size'
      if (attr.name === 'Color' && searchParams.get('colors')) {
        initial['Color'] = searchParams.get('colors')?.split(',') || []
      } else if (attr.name === 'Size' && searchParams.get('sizes')) {
        initial['Size'] = searchParams.get('sizes')?.split(',') || []
      } else {
        const urlKey = attr.name.toLowerCase()
        const values = searchParams.get(urlKey)?.split(',').filter(Boolean)
        if (values && values.length > 0) {
            initial[attr.name] = values
        }
      }
    })
    return initial
  })

  const [isOpen, setIsOpen] = useState(false)

  // Update local state when URL changes
  useEffect(() => {
    setMinPrice(searchParams.get('minPrice') || '')
    setMaxPrice(searchParams.get('maxPrice') || '')
    setCategory(searchParams.get('category') || '')
    
    const nextAttributes: Record<string, string[]> = {}
    attributes.forEach(attr => {
      let values: string[] = []
      if (attr.name === 'Color' && searchParams.get('colors')) {
        values = searchParams.get('colors')?.split(',').filter(Boolean) || []
      } else if (attr.name === 'Size' && searchParams.get('sizes')) {
        values = searchParams.get('sizes')?.split(',').filter(Boolean) || []
      } else {
        const urlKey = attr.name.toLowerCase()
        values = searchParams.get(urlKey)?.split(',').filter(Boolean) || []
      }

      if (values.length > 0) {
          nextAttributes[attr.name] = values
      }
    })
    setSelectedAttributes(nextAttributes)
  }, [searchParams, attributes])

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    
    // Category
    if (category) {
      params.set('category', category)
    } else {
      params.delete('category')
    }

    // Price
    if (minPrice) params.set('minPrice', minPrice)
    else params.delete('minPrice')

    if (maxPrice) params.set('maxPrice', maxPrice)
    else params.delete('maxPrice')

    // Attributes
    // Clear old generic attribute params first
    attributes.forEach(attr => {
        params.delete(attr.name.toLowerCase())
    })
    params.delete('colors')
    params.delete('sizes')

    // Set new ones
    Object.entries(selectedAttributes).forEach(([name, values]) => {
      if (values.length > 0) {
          // Special case for Color/Size to keep existing URLs
          if (name === 'Color') params.set('colors', values.join(','))
          else if (name === 'Size') params.set('sizes', values.join(','))
          else params.set(name.toLowerCase(), values.join(','))
      }
    })

    // Reset page on filter change
    params.set('page', '1')

    router.push(`/products?${params.toString()}`)
    setIsOpen(false)
  }

  const clearFilters = () => {
    setMinPrice('')
    setMaxPrice('')
    setCategory('')
    setSelectedAttributes({})
    const params = new URLSearchParams(searchParams.toString())
    params.delete('minPrice')
    params.delete('maxPrice')
    params.delete('category')
    params.delete('colors')
    params.delete('sizes')
    attributes.forEach(attr => params.delete(attr.name.toLowerCase()))
    params.set('page', '1')
    router.push(`/products?${params.toString()}`)
    setIsOpen(false)
  }

  const toggleAttribute = (name: string, value: string) => {
    setSelectedAttributes(prev => {
      const current = prev[name] || []
      const next = current.includes(value) 
        ? current.filter(v => v !== value) 
        : [...current, value]
      
      return { ...prev, [name]: next }
    })
  }

  return (
    <div className="flex items-center">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm" className="h-9 gap-2 uppercase font-medium">
            <Filter className="h-4 w-4" /> Filters
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[300px] sm:w-[350px] flex flex-col p-0">
          <div className="px-6 py-4 space-y-4">
            <SheetHeader className="px-0">
              <SheetTitle className="uppercase tracking-widest text-left">Filters</SheetTitle>
              <SheetDescription className="text-left">
                Refine your search parameters.
              </SheetDescription>
            </SheetHeader>
          </div>
          
          <ScrollArea className="flex-1 px-6 overflow-auto">
            <div className="grid gap-8 pb-8 px-1">
              {/* Categories */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold uppercase tracking-wide text-sm">Category</h3>
                  {category && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setCategory('')}
                      className="h-auto p-0 text-xs text-muted-foreground uppercase"
                    >
                      Clear
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((c) => {
                    const isParentSelected = category === c.slug;
                    const isChildSelected = c.children?.some(child => child.slug === category);
                    const isOpen = isParentSelected || isChildSelected;

                    return (
                      <div key={c.id} className="space-y-2">
                        <Button
                          variant={isOpen ? "secondary" : "outline"}
                          size="sm"
                          className={cn(
                            "justify-center w-full uppercase text-[10px] h-12 font-bold transition-all border",
                            isOpen ? "border-primary bg-secondary/50" : "border-muted-foreground/10 hover:border-muted-foreground/20"
                          )}
                          onClick={() => setCategory(c.slug)}
                        >
                          {c.name}
                        </Button>
                        
                        {/* Children rendering */}
                        {c.children && c.children.length > 0 && isOpen && (
                          <div className="col-span-2 grid grid-cols-2 gap-2 pt-1 transition-all">
                             {c.children.map(child => (
                               <Button
                                  key={child.id}
                                  variant={category === child.slug ? "secondary" : "ghost"}
                                  size="sm"
                                  className={`justify-center w-full uppercase text-[9px] h-10 border ${
                                    category === child.slug ? "border-primary bg-secondary" : "border-dashed"
                                  }`}
                                  onClick={() => setCategory(child.slug)}
                               >
                                 {child.name}
                               </Button>
                             ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <Separator />

              {/* Price Range */}
              <div className="space-y-4">
                <h3 className="font-bold uppercase tracking-wide text-sm">Price Range (₹)</h3>
                <div className="flex items-center gap-2">
                  <Input 
                    type="number" 
                    placeholder="Min" 
                    value={minPrice} 
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="h-9"
                  />
                  <span className="text-muted-foreground">-</span>
                  <Input 
                    type="number" 
                    placeholder="Max" 
                    value={maxPrice} 
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="h-9"
                  />
                </div>
              </div>

              {/* Dynamic Attributes */}
              {attributes.map((attr) => (
                <div key={attr.id} className="space-y-4">
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="font-bold uppercase tracking-wide text-sm">{attr.name}</h3>
                      <div className="flex flex-wrap gap-2.5">
                        {Object.entries(attr.values || {}).map(([label, value]) => {
                          const isColor = attr.name.toLowerCase() === 'color' || attr.input_type === 'color';
                          const isSelected = (selectedAttributes[attr.name] || []).includes(label);
                          
                          if (isColor) {
                            return (
                              <ColorBadge
                                key={label}
                                color={value}
                                title={label}
                                selected={isSelected}
                                showCheckmark
                                size="lg"
                                onClick={() => toggleAttribute(attr.name, label)}
                              />
                            );
                          }

                          return (
                            <VariationBadge
                              key={label}
                              value={{ name: label, value: value }}
                              selected={isSelected}
                              onClick={() => toggleAttribute(attr.name, label)}
                            />
                          );
                        })}
                      </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="flex flex-col gap-3 mt-auto p-6 border-t bg-background">
            <Button onClick={applyFilters} className="uppercase tracking-wide w-full h-12 font-bold">
              Apply Filters
            </Button>
            <Button variant="outline" onClick={clearFilters} className="uppercase tracking-wide w-full font-bold">
              Clear All
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
