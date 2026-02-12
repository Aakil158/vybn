"use client"

import { useState, useEffect } from 'react'
import { ProductVariant } from '@/lib/types/product'
import { cn } from '@/lib/utils'
import { ColorBadge } from './color-badge'
import { VariationBadge } from './variation-badge'
import { getAttributes, Attribute } from '@/lib/services/attributes'

interface VariantSelectorProps {
  variants: ProductVariant[]
  onVariantChange: (variant: ProductVariant | null) => void
  onColorChange?: (color: string | null) => void
}

export function VariantSelector({ variants, onVariantChange, onColorChange }: VariantSelectorProps) {
  // 1. Identify all available attributes from the first variant (assuming uniform structure)
  // or aggregate keys from all variants to be safe.
  // Normalize keys to Title Case for display if possible, but keep original for lookup
  const rawKeys = Array.from(new Set(variants.flatMap(v => Object.keys(v.variant_attributes))))
  
  // Group keys by lowercase to merge "Color" and "color"
  const normalizedKeyMap: Record<string, string[]> = {}
  rawKeys.forEach(k => {
      const lower = k.toLowerCase()
      if (!normalizedKeyMap[lower]) normalizedKeyMap[lower] = []
      normalizedKeyMap[lower].push(k)
  })

  // We will display one selector per normalized key (e.g. "color")
  const displayKeys = Object.keys(normalizedKeyMap).sort((a, b) => {
      const priority = ['color', 'size']
      const aIdx = priority.indexOf(a)
      const bIdx = priority.indexOf(b)
      if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx
      if (aIdx !== -1) return -1
      if (bIdx !== -1) return 1
      return a.localeCompare(b)
  })

  // State to track selection for each attribute (using lowercase keys for consistency)
  const [selections, setSelections] = useState<Record<string, string>>({})
  const [attributeDefs, setAttributeDefs] = useState<Attribute[]>([])

  useEffect(() => {
      getAttributes().then(setAttributeDefs)
  }, [])

  // Helper to extract display value from a variant for a specific normalized key group
  const getAttrInfo = (v: ProductVariant, normalizedKey: string) => {
      // Find the actual key this variant uses
      const actualKeys = normalizedKeyMap[normalizedKey] || []
      // Check each possible casing
      for (const k of actualKeys) {
          if (k in v.variant_attributes) {
              const val = v.variant_attributes[k]
              if (typeof val === 'object' && val !== null && 'name' in val) {
                  return { name: val.name, value: (val as any).value || val.name, found: true }
              }
              return { name: String(val), value: String(val), found: true }
          }
      }
      return { name: '', value: '', found: false }
  }

  // Initialize defaults
  useEffect(() => {
    if (variants.length === 0) return

    setSelections(prev => {
        const next = { ...prev }
        let changed = false

        // For each attribute, if not selected, pick a valid default
        for (const key of displayKeys) {
            if (!next[key]) {
                 const validVariant = variants.find(v => {
                      return Object.entries(next).every(([k, selVal]) => {
                          if (k === key) return true 
                          const info = getAttrInfo(v, k)
                          return info.found && info.name === selVal
                      }) && v.stock_quantity > 0
                 }) || variants[0]

                 const info = getAttrInfo(validVariant, key)
                 if (info.found) {
                     next[key] = info.name
                     changed = true
                 }
            }
        }
        return changed ? next : prev
    })
  }, [variants, displayKeys]) // Removed 'allKeys' dependency

  // Notify parent of selected variant
  useEffect(() => {
      const selectedVariant = variants.find(v => {
          return Object.entries(selections).every(([key, val]) => {
              const info = getAttrInfo(v, key)
              return info.found && info.name === val
          })
      })
      onVariantChange(selectedVariant || null)

      // Notify color change if "Color" attribute exists
      const colorKey = displayKeys.find(k => k === 'color')
      if (colorKey && selections[colorKey]) {
          onColorChange?.(selections[colorKey])
      }
  }, [selections, variants, onVariantChange, onColorChange, displayKeys])

  if (variants.length === 0) return null

  return (
    <div className="space-y-6">
       {displayKeys.map(key => {
           // Get all unique values for this attribute
           const uniqueValues = new Map<string, any>() // name -> { name, value }
           variants.forEach(v => {
               const info = getAttrInfo(v, key)
               if (info.found) {
                   // Try to find in definitions for better name/value
                   const def = attributeDefs.find(d => d.name.toLowerCase() === key.toLowerCase())
                   if (def) {
                       const defValues = typeof def.values === 'string' ? JSON.parse(def.values) : def.values
                       const resolvedValue = defValues[info.name]
                       if (resolvedValue) {
                           uniqueValues.set(info.name, { name: info.name, value: resolvedValue })
                           return
                       }
                   }
                   uniqueValues.set(info.name, { name: info.name, value: info.value })
               }
           })
           
           const values = Array.from(uniqueValues.keys())
           const isColor = key.includes('color')
           
           // Determine display label (capitalize first letter of normalized key)
           const displayLabel = key.charAt(0).toUpperCase() + key.slice(1)

           return (
               <div key={key} className="space-y-3">
                   <label className="text-xs uppercase tracking-wide font-medium text-muted-foreground">
                       {displayLabel}: <span className="text-foreground">{selections[key]?.includes('-') ? selections[key].split('-')[0].trim() : selections[key]}</span>
                   </label>
                   
                   {isColor ? (
                        <div className="flex flex-wrap gap-2.5">
                            {values.map(val => {
                                 const item = uniqueValues.get(val)
                                 const colorHex = item?.value || val
                                 const isSelected = selections[key] === val
                                
                                return (
                                    <ColorBadge
                                        key={val}
                                        color={colorHex}
                                        title={val}
                                        selected={isSelected}
                                        onClick={() => setSelections(prev => ({ ...prev, [key]: val }))}
                                    />
                                )
                            })}
                        </div>
                   ) : (
                        <div className="flex flex-wrap gap-2">
                             {values.map(val => {
                                 const isSelected = selections[key] === val
                                 
                                 // Check availability
                                 const isAvailable = variants.some(v => {
                                      const info = getAttrInfo(v, key)
                                      if (!info.found || info.name !== val) return false
                                      
                                      // Check overlap with other current selections
                                      return Object.entries(selections).every(([k, sVal]) => {
                                          if (k === key) return true
                                          const otherInfo = getAttrInfo(v, k)
                                          return otherInfo.found && otherInfo.name === sVal
                                      }) && v.stock_quantity > 0
                                 })
                                 
                                 const isOutOfStock = !isAvailable

                                  return (
                                     <VariationBadge
                                         key={val}
                                         value={uniqueValues.get(val)}
                                         selected={isSelected}
                                         disabled={isOutOfStock}
                                         onClick={() => setSelections(prev => ({ ...prev, [key]: val }))}
                                     />
                                 )
                             })}
                        </div>
                   )}
               </div>
           )
       })}
    </div>
  )
}
