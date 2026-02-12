"use client"

import { useState, useEffect, Dispatch, SetStateAction } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Trash2, Plus, RefreshCw, ImageIcon } from 'lucide-react'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MediaUpload } from '@/components/admin/media-upload'
import { MediaPicker } from '@/components/ui/media-picker'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { toast } from 'sonner'

import { Attribute } from '@/lib/services/attributes'
import { AttributeValueBadge } from '@/components/admin/attribute-value-badge'

interface VariantManagerProps {
  attributes: Record<string, string[]>
  setAttributes: Dispatch<SetStateAction<Record<string, string[]>>>
  variants: any[]
  setVariants: Dispatch<SetStateAction<any[]>>
  globalAttributes?: Attribute[]
  basePrice?: number // Passed from parent to set default
  slug?: string
}

export function VariantManager({ 
  attributes, 
  setAttributes, 
  variants,
  setVariants,
  globalAttributes = [],
  basePrice = 0,
  slug = ''
}: VariantManagerProps) {
  const [newAttrKey, setNewAttrKey] = useState('')
  const [newAttrValue, setNewAttrValue] = useState('')

  const addAttributeValue = (key: string, value: string) => {
    if (!value) return
    setAttributes(prev => {
      const currentValues = prev[key] || []
      if (currentValues.includes(value)) return prev
      return {
        ...prev,
        [key]: [...currentValues, value]
      }
    })
  }

  const toggleAttributeValue = (key: string, value: string) => {
    setAttributes(prev => {
      const currentValues = prev[key] || []
      if (currentValues.includes(value)) {
        const nextValues = currentValues.filter(v => v !== value)
        if (nextValues.length === 0) {
          const { [key]: _, ...rest } = prev
          return rest
        }
        return { ...prev, [key]: nextValues }
      }
      return { ...prev, [key]: [...currentValues, value] }
    })
  }

  const removeAttributeValue = (key: string, index: number) => {
    setAttributes(prev => {
      const newValues = [...prev[key]]
      newValues.splice(index, 1)
      if (newValues.length === 0) {
        const { [key]: _, ...rest } = prev
        return rest
      }
      return { ...prev, [key]: newValues }
    })
  }

  const generateVariants = () => {
    const keys = Object.keys(attributes)
    if (keys.length === 0) return

    // Helper to generate combinations
    const combine = (index: number, current: Record<string, string | { name: string, value: string }>): any[] => {
      if (index === keys.length) {
        return [{
            variant_attributes: current,
            sku: slug ? `${slug}-${Object.values(current).map(v => typeof v === 'object' ? v.name : v).join('-')}`.toUpperCase() : '', 
            base_price: basePrice, // Set default base price
            selling_price: basePrice, // Default selling price same as base
            price_adjustment: 0,
            stock_quantity: 0,
            is_available: true,
            images: [] 
        }]
      }
      const key = keys[index]
      const values = attributes[key]
      let results: any[] = []
      for (const keyVal of values) {
        // Find if this attribute is a color type
        const attrDef = globalAttributes.find(a => a.name === key)
        let finalVal: string | { name: string, value: string } = keyVal

        if (attrDef?.input_type === 'color') {
          // Find the value associated with this key from global definition
          // attributes[key] stores just the Keys selected by user (e.g. "Red")
          // keyVal is "Red"
          // We need to look up mapped value (e.g. "#FF0000") in attrDef.values
          const mappedValue = (attrDef.values as Record<string, string>)[keyVal]
          if (mappedValue) {
            finalVal = { name: keyVal, value: mappedValue }
          }
        }

        results = results.concat(combine(index + 1, { ...current, [key]: finalVal }))
      }
      return results
    }

    const generated = combine(0, {})
    setVariants(generated)
  }

  const [selectedVariants, setSelectedVariants] = useState<number[]>([])
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [bulkPrice, setBulkPrice] = useState('')
  const [bulkSellingPrice, setBulkSellingPrice] = useState('')
  const [bulkStock, setBulkStock] = useState('')
  const [bulkSKU, setBulkSKU] = useState('')

  const toggleVariantSelection = (originalIndex: number) => {
    console.log('🔵 [DEBUG] toggleVariantSelection called with index:', originalIndex)
    setSelectedVariants(prev => {
      const newSelection = prev.includes(originalIndex) ? prev.filter(i => i !== originalIndex) : [...prev, originalIndex]
      console.log('🔵 [DEBUG] Selected variants changed from:', prev, 'to:', newSelection)
      return newSelection
    })
  }

  // Debug: Log whenever variants state changes
  useEffect(() => {
    console.log('🔄 [DEBUG] Variants state updated, count:', variants.length)
    console.log('🔄 [DEBUG] Current variants:', variants)
  }, [variants])

  const applyBulkPrice = () => {
    console.log('🟢 [DEBUG] applyBulkPrice called')
    console.log('🟢 [DEBUG] bulkPrice input value:', bulkPrice)
    console.log('🟢 [DEBUG] selectedVariants:', selectedVariants)
    
    if (!bulkPrice) {
      console.log('🔴 [DEBUG] applyBulkPrice aborted - no bulkPrice value')
      return
    }
    
    const newPrice = Number(bulkPrice)
    console.log('🟢 [DEBUG] Parsed newPrice:', newPrice)
    
    setVariants(prev => {
      console.log('🟢 [DEBUG] Current variants before update:', prev)
      const updated = prev.map((v, idx) => {
        if (!selectedVariants.includes(idx)) {
          console.log(`🟡 [DEBUG] Variant ${idx} NOT selected, skipping`)
          return v
        }
        
        let newSelling = v.selling_price
        if (newSelling > newPrice) {
          newSelling = newPrice
        }
        console.log(`🟢 [DEBUG] Variant ${idx} UPDATING: base_price ${v.base_price} -> ${newPrice}, selling_price ${v.selling_price} -> ${newSelling}`)
        return { ...v, base_price: newPrice, selling_price: newSelling }
      })
      console.log('🟢 [DEBUG] Updated variants:', updated)
      return updated
    })
    
    setBulkPrice('')
    toast.success(`MRP ₹${newPrice} applied to ${selectedVariants.length} variants. Click "Save Product" to persist changes.`, {
      duration: 5000,
    })
  }

  const applyBulkSellingPrice = () => {
    console.log('🟣 [DEBUG] applyBulkSellingPrice called')
    console.log('🟣 [DEBUG] bulkSellingPrice input:', bulkSellingPrice)
    console.log('🟣 [DEBUG] selectedVariants:', selectedVariants)
    
    if (!bulkSellingPrice) {
      console.log('🔴 [DEBUG] applyBulkSellingPrice aborted - no value')
      return
    }
    
    const newSellingPrice = Number(bulkSellingPrice)
    console.log('🟣 [DEBUG] Parsed newSellingPrice:', newSellingPrice)
    
    setVariants(prev => {
      console.log('🟣 [DEBUG] Current variants before selling price update:', prev)
      const updated = prev.map((v, idx) => {
        if (!selectedVariants.includes(idx)) return v

        const base = v.base_price ?? basePrice
        const finalPrice = Math.min(newSellingPrice, base)
        console.log(`🟣 [DEBUG] Variant ${idx} selling_price: ${v.selling_price} -> ${finalPrice}`)
        return { ...v, selling_price: finalPrice }
      })
      console.log('🟣 [DEBUG] Updated variants:', updated)
      return updated
    })
    
    setBulkSellingPrice('')
    toast.success(`Selling Price ₹${newSellingPrice} applied to ${selectedVariants.length} variants. Click "Save Product" to persist changes.`, {
      duration: 5000,
    })
  }

  const applyBulkStock = () => {
    console.log('🟠 [DEBUG] applyBulkStock called')
    console.log('🟠 [DEBUG] bulkStock input:', bulkStock)
    console.log('🟠 [DEBUG] selectedVariants:', selectedVariants)
    
    if (!bulkStock) {
      console.log('🔴 [DEBUG] applyBulkStock aborted - no value')
      return
    }
    
    setVariants(prev => {
      console.log('🟠 [DEBUG] Current variants before stock update:', prev)
      const updated = prev.map((v, idx) => {
        if (!selectedVariants.includes(idx)) return v
        console.log(`🟠 [DEBUG] Variant ${idx} stock: ${v.stock_quantity} -> ${Number(bulkStock)}`)
        return { ...v, stock_quantity: Number(bulkStock) }
      })
      console.log('🟠 [DEBUG] Updated variants:', updated)
      return updated
    })
    
    setBulkStock('')
    toast.success(`Stock updated for ${selectedVariants.length} variants. Click "Save Product" to persist changes.`, {
      duration: 5000,
    })
  }

  const applyBulkSKU = () => {
    if (!bulkSKU) return
    setVariants(prev => prev.map((v, idx) => {
        if (!selectedVariants.includes(idx)) return v
        
        let currentAttrString = ''
        // Safely handle variant_attributes values
        const parts = Object.values(v.variant_attributes).map(val => {
            if (typeof val === 'object' && val !== null && 'name' in val) {
                return (val as any).name
            }
            return String(val)
        })
        currentAttrString = parts.join('-')
        
        return { ...v, sku: `${bulkSKU}-${currentAttrString}`.toUpperCase() }
    }))
    setBulkSKU('')
    toast.success(`SKU prefix applied to ${selectedVariants.length} variants. Click "Save Product" to persist changes.`, {
      duration: 5000,
    })
  }

  const toggleBulkAvailability = (available: boolean) => {
    setVariants(prev => prev.map((v, idx) => {
        if (!selectedVariants.includes(idx)) return v
        return { ...v, is_available: available }
    }))
    toast.success(`${available ? 'Enabled' : 'Disabled'} ${selectedVariants.length} variants. Click "Save Product" to persist changes.`, {
      duration: 5000,
    })
  }

  const deleteSelectedVariants = () => {
    const count = selectedVariants.length
    // Filter out variants whose original index is in selectedVariants
    const newVariants = variants.filter((_, idx) => !selectedVariants.includes(idx))
    setVariants(newVariants)
    setSelectedVariants([])
    toast.success(`Removed ${count} variants. Click "Save Product" to persist changes.`, {
      duration: 5000,
    })
  }

  const visibleVariants = variants
    .map((variant, index) => ({ variant, originalIndex: index }))
    .filter(({ variant }) => {
      return Object.entries(filters).every(([key, filterVal]) => {
        if (!filterVal || filterVal === 'all') return true
        const vVal = variant.variant_attributes[key]
        let vValStr = String(vVal)
        if (typeof vVal === 'object' && vVal !== null && 'name' in vVal) {
            vValStr = (vVal as any).name
        }
        return vValStr === filterVal
      })
    })

  const hasActiveFilters = Object.keys(filters).length > 0

  const selectedGlobalAttr = globalAttributes.find(a => a.name === newAttrKey)

  return (
    <div className="space-y-6 pb-20">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Define Attributes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Attribute Name</Label>
                <Select 
                  value={newAttrKey} 
                  onValueChange={(val) => {
                    setNewAttrKey(val)
                    setNewAttrValue('')
                  }}
                  disabled={globalAttributes.length === 0}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={globalAttributes.length === 0 ? "No global attributes found" : "Select attribute"} />
                  </SelectTrigger>
                  <SelectContent>
                    {globalAttributes.map(attr => (
                      <SelectItem key={attr.id} value={attr.name}>
                          {attr.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedGlobalAttr && (
                <div className="space-y-3">
                  <Label className="text-xs uppercase text-muted-foreground font-bold">Select Possible Values</Label>
                  <div className="flex flex-wrap gap-2 max-h-[200px] overflow-y-auto p-1">
                      {Object.entries(selectedGlobalAttr.values).map(([key, val]) => {
                        const isSelected = (attributes[newAttrKey] || []).includes(key)
                        return (
                          <div key={key} onClick={() => toggleAttributeValue(newAttrKey, key)} className="cursor-pointer">
                             <AttributeValueBadge 
                                attributeName={newAttrKey}
                                value={key}
                                colorValue={selectedGlobalAttr.input_type === 'color' ? val : undefined}
                                className={`hover:scale-105 ${isSelected ? 'ring-2 ring-primary/20 border-primary' : ''}`}
                             />
                          </div>
                        )
                      })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>Custom Value (Press Enter to add)</Label>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Add a value not in the list..." 
                    value={newAttrValue}
                    onChange={e => setNewAttrValue(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        if(newAttrKey && newAttrValue) {
                            addAttributeValue(newAttrKey, newAttrValue)
                            setNewAttrValue('')
                        }
                      }
                    }}
                  />
                  <Button 
                      type="button"
                      size="icon"
                      onClick={() => {
                          if(newAttrKey && newAttrValue) {
                              addAttributeValue(newAttrKey, newAttrValue)
                              setNewAttrValue('')
                          }
                      }}
                  >
                      <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-4 border-l pl-6">
              <Label className="text-sm font-bold uppercase text-muted-foreground">Selected Configurations</Label>
              <div className="space-y-4">
                {Object.entries(attributes).length === 0 ? (
                  <div className="h-[150px] flex items-center justify-center border-2 border-dashed rounded-lg text-muted-foreground text-sm">
                    No attributes defined yet.
                  </div>
                ) : (
                  Object.entries(attributes).map(([key, values]) => (
                    <div key={key} className="bg-muted/50 p-3 rounded-lg border">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-bold text-sm uppercase tracking-tight">{key}</h4>
                        <span className="text-[10px] text-muted-foreground">{values.length} selected</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {values.map((val, idx) => {
                          // Handle object values (like color)
                          let displayVal = String(val)
                          if (typeof val === 'object' && val !== null && 'name' in val) {
                              displayVal = (val as any).name
                          }

                          // Try to find color if available
                          const globalAttr = globalAttributes.find(a => a.name === key)
                          let colorVal = undefined
                          
                          // If it's a color input, get the hex value
                          if (globalAttr && globalAttr.input_type === 'color' && globalAttr.values) {
                              // If val is already the object {name, value}, use value
                              if (typeof val === 'object' && val !== null && 'value' in val) {
                                  colorVal = (val as any).value
                              } else {
                                  // Otherwise look it up by name
                                  colorVal = (globalAttr.values as Record<string, string>)[displayVal]
                              }
                          }

                          return (
                            <AttributeValueBadge 
                                key={idx}
                                attributeName={key}
                                value={displayVal}
                                colorValue={colorVal}
                                onRemove={() => removeAttributeValue(key, idx)}
                                size="sm"
                            />
                          )
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          
          <Button 
            type="button" 
            className="w-full h-12 text-sm font-bold uppercase tracking-wider" 
            onClick={generateVariants}
            disabled={Object.keys(attributes).length === 0}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Generate Variations Combination
          </Button>
        </CardContent>
      </Card>

      {variants.length > 0 && (
        <Card>
            <CardHeader className="flex flex-col space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <CardTitle className="text-lg">2. Edit Variations ({variants.length})</CardTitle>
                    
                    {/* Filters */}
                    <div className="flex flex-wrap items-center gap-2">
                        {Object.keys(attributes).map(attrName => (
                            <Select 
                                key={attrName} 
                                value={filters[attrName] || "all"} 
                                onValueChange={(val) => setFilters(prev => {
                                    if (val === 'all') {
                                        const { [attrName]: _, ...rest } = prev
                                        return rest
                                    }
                                    return { ...prev, [attrName]: val }
                                })}
                            >
                                <SelectTrigger className="w-[140px] h-8 text-xs">
                                    <SelectValue placeholder={`Filter ${attrName}`} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All {attrName}</SelectItem>
                                    {attributes[attrName].map(val => (
                                        <SelectItem key={val} value={val}>{val}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        ))}
                        {hasActiveFilters && (
                            <Button variant="ghost" size="sm" onClick={() => setFilters({})} className="h-8 px-2 text-xs">
                                Clear Filters
                            </Button>
                        )}
                    </div>
                </div>
                
                {/* Bulk Actions Toolbar */}
                <div className="flex flex-wrap items-center gap-2 bg-muted/30 p-2 rounded-lg border">
                  <div className="flex items-center gap-2 pr-2 border-r">
                    <Checkbox 
                      checked={visibleVariants.length > 0 && visibleVariants.every(v => selectedVariants.includes(v.originalIndex))}
                      onCheckedChange={(checked) => {
                        if (checked) {
                            // Select all VISIBLE variants
                            const visibleIndexes = visibleVariants.map(v => v.originalIndex)
                            // Merge with existing selection
                            setSelectedVariants(prev => Array.from(new Set([...prev, ...visibleIndexes])))
                        } else {
                            // Deselect all VISIBLE variants
                            const visibleIndexes = visibleVariants.map(v => v.originalIndex)
                            setSelectedVariants(prev => prev.filter(i => !visibleIndexes.includes(i)))
                        }
                      }}
                    />
                    <span className="text-xs font-bold uppercase">{selectedVariants.length} Selected</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Input 
                      placeholder="MRP" 
                      className="w-16 h-8 text-xs" 
                      type="number" 
                      value={bulkPrice} 
                      onChange={e => setBulkPrice(e.target.value)} 
                    />
                    <Button size="sm" className="h-8 text-[10px] uppercase px-3 bg-black text-white hover:bg-black/90" onClick={applyBulkPrice} disabled={selectedVariants.length === 0}>Set</Button>
                  </div>

                  <div className="flex items-center gap-1">
                    <Input 
                      placeholder="Selling" 
                      className="w-16 h-8 text-xs" 
                      type="number" 
                      value={bulkSellingPrice} 
                      onChange={e => setBulkSellingPrice(e.target.value)} 
                    />
                    <Button size="sm" className="h-8 text-[10px] uppercase px-3 bg-black text-white hover:bg-black/90" onClick={applyBulkSellingPrice} disabled={selectedVariants.length === 0}>Set</Button>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Input 
                      placeholder="Stock" 
                      className="w-20 h-8 text-xs" 
                      type="number" 
                      value={bulkStock} 
                      onChange={e => setBulkStock(e.target.value)} 
                    />
                    <Button size="sm" className="h-8 text-[10px] uppercase px-3 bg-black text-white hover:bg-black/90" onClick={applyBulkStock} disabled={selectedVariants.length === 0}>Set</Button>
                  </div>

                  <div className="flex items-center gap-1">
                    <Input 
                      placeholder="SKU Prefix" 
                      className="w-24 h-8 text-xs" 
                      value={bulkSKU} 
                      onChange={e => setBulkSKU(e.target.value)} 
                    />
                    <Button size="sm" className="h-8 text-[10px] uppercase px-3 bg-black text-white hover:bg-black/90" onClick={applyBulkSKU} disabled={selectedVariants.length === 0}>Apply</Button>
                  </div>

                  <div className="flex items-center gap-1">
                    <MediaPicker 
                        multiSelect 
                        initialBucket="product-gallery"
                        onSelect={(urls) => {
                            setVariants(prev => prev.map((v, idx) => {
                                if (!selectedVariants.includes(idx)) return v
                                // Append new images to existing ones
                                const limit = 5
                                const current = v.images || []
                                const newImages = Array.from(new Set([...current, ...urls])).slice(0, limit)
                                return { ...v, images: newImages }
                            }))
                            toast.success(`Images added to ${selectedVariants.length} variants.`)
                        }}
                        trigger={
                            <Button size="sm" className="h-8 text-[10px] uppercase px-3 bg-black text-white hover:bg-black/90" disabled={selectedVariants.length === 0}>
                                <ImageIcon className="mr-2 h-3.5 w-3.5" />
                                Assign Images
                            </Button>
                        }
                    />
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="h-8 text-[10px] uppercase" disabled={selectedVariants.length === 0}>Actions</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => toggleBulkAvailability(true)}>Set Available</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toggleBulkAvailability(false)}>Set Unavailable</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={deleteSelectedVariants} className="text-red-500">
                        <Trash2 className="mr-2 h-3.5 w-3.5" />
                        Delete Selected
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
            </CardHeader>
            <CardContent className="p-0 sm:p-6">
                {/* Desktop view: Table */}
                <div className="hidden lg:block overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-10"></TableHead>
                                <TableHead>Attributes/Image</TableHead>
                                <TableHead>Price (₹)</TableHead>
                                <TableHead>Stock/SKU</TableHead>
                                <TableHead className="w-10">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {visibleVariants.map(({ variant, originalIndex }) => (
                                <TableRow key={originalIndex} className={selectedVariants.includes(originalIndex) ? "bg-muted/50" : ""}>
                                    <TableCell>
                                      <Checkbox 
                                        checked={selectedVariants.includes(originalIndex)}
                                        onCheckedChange={() => toggleVariantSelection(originalIndex)}
                                      />
                                    </TableCell>
                                    <TableCell className="align-top">
                                        <div className="flex gap-4 items-start">
                                            <div className="w-16 h-16 flex-shrink-0">
                                                <MediaUpload 
                                                    value={variant.images || []}
                                                    onChange={(val) => {
                                                        const newVariants = [...variants]
                                                        newVariants[originalIndex].images = val
                                                        setVariants(newVariants)
                                                    }}
                                                    maxFiles={5}
                                                    itemClassName="w-16 h-16"
                                                    compact={true}
                                                />
                                            </div>
                                            <div className="flex flex-col gap-1.5 min-w-[140px]">
                                                {Object.entries(variant.variant_attributes).map(([k, v]) => {
                                                    // Try to find the color value if it's a string
                                                    let displayValue = String(v)
                                                    let colorValue: string | null = null

                                                    if (typeof v === 'object' && v !== null && 'value' in v) {
                                                        displayValue = (v as any).name
                                                        colorValue = (v as any).value
                                                    } else if (typeof v === 'string') {
                                                        const globalAttr = globalAttributes.find(a => a.name === k)
                                                        if (globalAttr && globalAttr.input_type === 'color' && globalAttr.values) {
                                                            colorValue = (globalAttr.values as Record<string, string>)[v]
                                                        }
                                                    }

                                                    return (
                                                        <AttributeValueBadge 
                                                            key={k}
                                                            attributeName={k}
                                                            value={displayValue}
                                                            colorValue={colorValue || undefined}
                                                            size="sm"
                                                        />
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="align-top">
                                        <div className="flex flex-col gap-2">
                                            <div className="space-y-1">
                                                <Label className="text-[10px] uppercase font-bold text-muted-foreground">MRP</Label>
                                                <Input 
                                                    key={`mrp-${originalIndex}-${variant.base_price}`}
                                                    type="number"
                                                    className="w-28 h-8 font-medium text-xs"
                                                    value={variant.base_price ?? basePrice}
                                                    onChange={e => {
                                                        const newPrice = Number(e.target.value)
                                                        const newVariants = [...variants]
                                                        newVariants[originalIndex].base_price = newPrice
                                                        // Cap selling price if it exceeds new base price
                                                        if (newVariants[originalIndex].selling_price > newPrice) {
                                                            newVariants[originalIndex].selling_price = newPrice
                                                        }
                                                        setVariants(newVariants)
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Selling Price</Label>
                                                <Input 
                                                    key={`selling-${originalIndex}-${variant.selling_price}`}
                                                    type="number"
                                                    className="w-28 h-8 font-bold text-xs"
                                                    value={variant.selling_price ?? 0}
                                                    onChange={e => {
                                                        const val = Number(e.target.value)
                                                        const base = variant.base_price ?? basePrice
                                                        const newVariants = [...variants]
                                                        newVariants[originalIndex].selling_price = Math.min(val, base)
                                                        setVariants(newVariants)
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="align-top">
                                         <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-1">
                                                <Label className="text-[10px] uppercase font-bold text-muted-foreground">SKU</Label>
                                                <Input 
                                                    className="w-full h-9"
                                                    value={variant.sku || ''}
                                                    placeholder="SKU"
                                                    onChange={e => {
                                                        const newVariants = [...variants]
                                                        newVariants[originalIndex].sku = e.target.value
                                                        setVariants(newVariants)
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[10px] uppercase font-bold text-muted-foreground">Stock</Label>
                                                <Input 
                                                    key={`stock-${originalIndex}-${variant.stock_quantity}`}
                                                    type="number"
                                                    className="w-full h-9"
                                                    value={variant.stock_quantity}
                                                    onChange={e => {
                                                        const newVariants = [...variants]
                                                        newVariants[originalIndex].stock_quantity = Number(e.target.value)
                                                        setVariants(newVariants)
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="align-top">
                                        <Button 
                                            variant="ghost" 
                                            size="icon"
                                            className="text-red-500 hover:text-red-600 hover:bg-red-50 h-9 w-9"
                                            onClick={() => {
                                                const newVariants = [...variants]
                                                newVariants.splice(originalIndex, 1)
                                                setVariants(newVariants)
                                            }}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                {/* Mobile View: Cards */}
                <div className="lg:hidden grid grid-cols-1 gap-4 p-4">
                  {visibleVariants.map(({ variant, originalIndex }) => (
                    <div key={originalIndex} className={cn(
                        "p-4 rounded-xl border-2 transition-all relative overflow-hidden",
                        selectedVariants.includes(originalIndex) ? "border-primary bg-primary/5 shadow-md" : "border-muted"
                      )}>
                      <div className="flex items-center gap-3 mb-4">
                        <Checkbox 
                          checked={selectedVariants.includes(originalIndex)}
                          onCheckedChange={() => toggleVariantSelection(originalIndex)}
                          className="w-5 h-5"
                        />
                        <div className="flex-1 flex flex-wrap gap-1">
                          {Object.entries(variant.variant_attributes).map(([k, v]) => {
                             let displayValue = String(v)
                             let colorValue: string | null = null

                             if (typeof v === 'object' && v !== null && 'value' in v) {
                                 displayValue = (v as any).name
                                 colorValue = (v as any).value
                             } else if (typeof v === 'string') {
                                 const globalAttr = globalAttributes.find(a => a.name === k)
                                 if (globalAttr && globalAttr.input_type === 'color' && globalAttr.values) {
                                     colorValue = (globalAttr.values as Record<string, string>)[v]
                                 }
                             }

                            return (
                                <AttributeValueBadge 
                                    key={k}
                                    attributeName={k}
                                    value={displayValue}
                                    colorValue={colorValue || undefined}
                                    size="sm"
                                />
                            )
                          })}
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-red-500"
                          onClick={() => {
                            const newVariants = [...variants]
                            newVariants.splice(originalIndex, 1)
                            setVariants(newVariants)
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="flex gap-4">
                        <div className="w-20 h-20 flex-shrink-0">
                          <MediaUpload 
                            value={variant.images || []}
                            onChange={(val) => {
                                const newVariants = [...variants]
                                newVariants[originalIndex].images = val
                                setVariants(newVariants)
                            }}
                            maxFiles={5}
                            itemClassName="w-20 h-20"
                            compact={true}
                          />
                        </div>
                        <div className="flex-1 space-y-4">
                          <div className="grid grid-cols-2 gap-2">
                             <div className="space-y-1">
                               <Label className="text-[10px] font-bold text-muted-foreground uppercase">MRP</Label>
                               <Input 
                                  type="number" 
                                  className="h-9 text-xs" 
                                  value={variant.base_price ?? basePrice}
                                  onChange={e => {
                                    const newVariants = [...variants]
                                    const val = Number(e.target.value)
                                    newVariants[originalIndex].base_price = val
                                    if (newVariants[originalIndex].selling_price > val) {
                                        newVariants[originalIndex].selling_price = val
                                    }
                                    setVariants(newVariants)
                                  }}
                                />
                             </div>
                             <div className="space-y-1">
                               <Label className="text-[10px] font-bold text-muted-foreground uppercase">Selling</Label>
                               <Input 
                                  type="number" 
                                  className="h-9 text-xs" 
                                  value={variant.selling_price ?? 0}
                                  onChange={e => {
                                    const newVariants = [...variants]
                                    const val = Number(e.target.value)
                                    const base = variant.base_price ?? basePrice
                                    newVariants[originalIndex].selling_price = Math.min(val, base)
                                    setVariants(newVariants)
                                  }}
                                />
                             </div>
                             <div className="space-y-1">
                               <Label className="text-[10px] font-bold text-muted-foreground uppercase">Stock</Label>
                               <Input 
                                  type="number" 
                                  className="h-9 text-xs" 
                                  value={variant.stock_quantity}
                                  onChange={e => {
                                    const newVariants = [...variants]
                                    newVariants[originalIndex].stock_quantity = Number(e.target.value)
                                    setVariants(newVariants)
                                  }}
                                />
                             </div>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">SKU</Label>
                            <Input 
                              className="h-9 text-xs" 
                              placeholder="Variation SKU"
                              value={variant.sku || ''}
                              onChange={e => {
                                const newVariants = [...variants]
                                newVariants[originalIndex].sku = e.target.value
                                setVariants(newVariants)
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  )
}
