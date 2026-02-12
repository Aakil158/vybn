"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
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
import { getProducts } from "@/lib/services/products"

interface ProductPickerProps {
  selectedIds: string[]
  onChange: (ids: string[]) => void
  placeholder?: string
}

export function ProductPicker({ selectedIds = [], onChange, placeholder = "Select products..." }: ProductPickerProps) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [products, setProducts] = React.useState<{ id: string; name: string }[]>([])
  
  // Load products on open to ensure fresh list
  React.useEffect(() => {
    if (open) {
      const fetchProducts = async () => {
         const result = await getProducts({ limit: 100 }) // Fetch reasonable amount for picker
         if (result && result.data) {
             setProducts(result.data.map((p: any) => ({ id: p.id, name: p.name })))
         }
      }
      fetchProducts()
    }
  }, [open])

  const handleSelect = (currentValue: string) => {
    const isSelected = selectedIds.includes(currentValue)
    if (isSelected) {
      onChange(selectedIds.filter(id => id !== currentValue))
    } else {
      onChange([...selectedIds, currentValue])
    }
  }

  // Get names of selected products for display
  const selectedNames = products
    .filter(p => selectedIds.includes(p.id))
    .map(p => p.name)
    .join(", ")

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between h-auto min-h-[2.5rem]"
        >
          {selectedIds.length > 0
            ? `${selectedIds.length} selected`
            : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] sm:w-[400px] p-0">
        <Command>
          <CommandInput placeholder="Search products..." />
          <CommandList>
            <CommandEmpty>No product found.</CommandEmpty>
            <CommandGroup>
              {products.map((product) => (
                <CommandItem
                  key={product.id}
                  value={product.name} // Search by name
                  onSelect={() => handleSelect(product.id)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selectedIds.includes(product.id) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {product.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
