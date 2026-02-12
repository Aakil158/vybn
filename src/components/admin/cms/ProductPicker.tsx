"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Loader2, Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { getProducts, getProductBySlug } from "@/lib/services/products"
import { Product } from "@/lib/types/product"
import Image from "next/image"

interface ProductPickerProps {
  value: string
  onChange: (value: string) => void
  className?: string
}

export function ProductPicker({ value, onChange, className }: ProductPickerProps) {
  const [open, setOpen] = React.useState(false)
  const [products, setProducts] = React.useState<Product[]>([])
  const [loading, setLoading] = React.useState(false)
  const [searchLoading, setSearchLoading] = React.useState(false) // For search spinner
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null)
  const [query, setQuery] = React.useState("")
  const debouncedQuery = useDebounce(query, 300)

  // Fetch the label for the current value (slug)
  React.useEffect(() => {
    let active = true

    const fetchLabel = async () => {
      if (!value) {
        setSelectedProduct(null)
        return
      }
      
      // If we already have the product in our list, use it
      const existing = products.find(p => p.slug === value)
      if (existing) {
        setSelectedProduct(existing)
        return
      }

      // Otherwise fetch it
      setLoading(true)
      try {
        const product = await getProductBySlug(value)
        if (active && product) {
          setSelectedProduct(product)
        }
      } catch (error) {
        console.error("Failed to fetch product label", error)
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchLabel()
    return () => { active = false }
  }, [value, products])

  // Fetch products when query changes or on open
  React.useEffect(() => {
    let active = true

    const fetchProducts = async () => {
      setSearchLoading(true)
      try {
        const result = await getProducts({ 
          search: debouncedQuery,
          limit: 20 
        })
        if (active) {
          setProducts(result.data)
        }
      } catch (error) {
        console.error("Failed to fetch products", error)
      } finally {
        if (active) setSearchLoading(false)
      }
    }

    if (open) {
        fetchProducts()
    }

    return () => { active = false }
  }, [debouncedQuery, open])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between", className)}
          disabled={loading}
        >
          {loading ? (
             <span className="flex items-center gap-2">
                 <Loader2 className="h-4 w-4 animate-spin" /> Loading...
             </span>
          ) : value ? (
            <div className="flex items-center gap-2 overflow-hidden">
                {selectedProduct?.images?.[0]?.url && (
                    <div className="relative h-6 w-6 rounded overflow-hidden shrink-0 border">
                        <Image 
                            src={selectedProduct.images[0].url} 
                            alt={selectedProduct.name} 
                            fill 
                            className="object-cover" 
                        />
                    </div>
                )}
                <span className="truncate max-w-[200px]">{selectedProduct?.name || value}</span>
            </div>
          ) : (
            "Select product..."
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command shouldFilter={false}>
          <CommandInput 
            placeholder="Search products..." 
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            {searchLoading && (
                <div className="py-6 text-center text-sm text-muted-foreground flex justify-center items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Searching...
                </div>
            )}
            {!searchLoading && products.length === 0 && (
                <CommandEmpty>No products found.</CommandEmpty>
            )}
            {!searchLoading && (
                <CommandGroup>
                {products.map((product) => (
                    <CommandItem
                    key={product.id}
                    value={product.slug}
                    onSelect={(currentValue) => {
                        onChange(currentValue === value ? "" : currentValue)
                        setOpen(false)
                    }}
                    >
                    <Check
                        className={cn(
                        "mr-2 h-4 w-4 shrink-0",
                        value === product.slug ? "opacity-100" : "opacity-0"
                        )}
                    />
                    <div className="flex items-center gap-2 overflow-hidden w-full">
                         {product.images?.[0]?.url ? (
                            <div className="relative h-8 w-8 rounded overflow-hidden shrink-0 border bg-muted">
                                <Image 
                                    src={product.images[0].url} 
                                    alt={product.name} 
                                    fill 
                                    className="object-cover" 
                                />
                            </div>
                        ) : (
                            <div className="h-8 w-8 rounded bg-muted shrink-0" />
                        )}
                        <div className="flex flex-col min-w-0">
                            <span className="truncate font-medium">{product.name}</span>
                            <span className="text-xs text-muted-foreground truncate">{product.slug}</span>
                        </div>
                    </div>
                    </CommandItem>
                ))}
                </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

// Simple debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = React.useState(value)

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}
