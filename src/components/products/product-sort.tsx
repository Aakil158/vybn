'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function ProductSort() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentSort = searchParams.get('sort') || 'newest'

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sort', value)
    router.push(`/products?${params.toString()}`)
  }

  return (
    <Select value={currentSort} onValueChange={handleSortChange}>
      <SelectTrigger className="w-[180px] h-9 text-xs uppercase font-medium">
        <SelectValue placeholder="Sort By" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="newest" className="text-xs uppercase">Newest Arrivals</SelectItem>
        <SelectItem value="bestsellers" className="text-xs uppercase">Best Sellers</SelectItem>
        <SelectItem value="featured" className="text-xs uppercase">Featured</SelectItem>
        <SelectItem value="sale" className="text-xs uppercase">On Sale</SelectItem>
        <SelectItem value="price_asc" className="text-xs uppercase">Price: Low to High</SelectItem>
        <SelectItem value="price_desc" className="text-xs uppercase">Price: High to Low</SelectItem>
      </SelectContent>
    </Select>
  )
}
