"use client"

import { Button } from "@/components/ui/button"
import { ChevronLeft, Save, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface ProductHeaderProps {
  loading: boolean
  isEditing: boolean
  onSave: () => void
}

export function ProductHeader({ loading, isEditing, onSave, productSlug, isActive }: ProductHeaderProps & { productSlug?: string, isActive?: boolean }) {
  const router = useRouter()

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">
          {isEditing ? "Edit Product" : "Create Product"}
        </h1>
        {isEditing && productSlug && (
             <Button variant="outline" size="sm" asChild>
                <a href={`/products/${productSlug}`} target="_blank" rel="noopener noreferrer">
                    View Product
                </a>
             </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={() => router.back()}>
          Discard
        </Button>
        <Button onClick={onSave} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" /> Save Product
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
