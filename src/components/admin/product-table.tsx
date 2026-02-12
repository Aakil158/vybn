"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Product } from "@/lib/types/product"
import { deleteProduct, deleteProductsBulk, updateProductStatus, updateProductsStatusBulk } from "@/lib/services/products"
import { DataTable } from "@/components/ui/data-table"
import { columns } from "./products/columns"
import { CheckCircle, XCircle, Trash2, Check, Download } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface ProductTableProps {
  products: Product[]
  filters?: {
    columnId: string
    title: string
    options: { label: string; value: string; icon?: React.ComponentType<{ className?: string }> }[]
  }[]
}

export function ProductTable({ products, filters = [] }: ProductTableProps) {
  const router = useRouter()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [bulkDeleteIds, setBulkDeleteIds] = useState<string[] | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [selectedRows, setSelectedRows] = useState<Product[]>([])

  const defaultFilters = [
    {
      columnId: "is_active",
      title: "Status",
      options: [
        { label: "Active", value: "true", icon: CheckCircle },
        { label: "Draft", value: "false", icon: XCircle },
      ]
    }
  ]
  const activeFilters = [...defaultFilters, ...filters]

  useEffect(() => {
      const handleDeleteRequest = (e: CustomEvent) => {
          setDeleteId(e.detail)
      }
      const handleStatusToggle = async (e: CustomEvent) => {
          const { id, isActive } = e.detail
          try {
              await updateProductStatus(id, isActive)
              toast.success(`Product marked as ${isActive ? 'Active' : 'Draft'}`)
              router.refresh()
          } catch (error) {
              toast.error("Failed to update product status")
          }
      }

      window.addEventListener('delete-product' as any, handleDeleteRequest)
      window.addEventListener('toggle-product-status' as any, handleStatusToggle)
      return () => {
          window.removeEventListener('delete-product' as any, handleDeleteRequest)
          window.removeEventListener('toggle-product-status' as any, handleStatusToggle)
      }
  }, [router])

  const handleDelete = async () => {
    if (!deleteId && !bulkDeleteIds) return
    setDeleting(true)
    try {
      if (deleteId) {
          await deleteProduct(deleteId)
          toast.success("Product deleted successfully")
      } else if (bulkDeleteIds) {
          await deleteProductsBulk(bulkDeleteIds)
          toast.success(`${bulkDeleteIds.length} products deleted successfully`)
      }
      router.refresh()
    } catch (error) {
      console.error("Failed to delete product", error)
      toast.error("Failed to delete product(s)")
    } finally {
      setDeleting(false)
      setDeleteId(null)
      setBulkDeleteIds(null)
    }
  }

  const handleBulkStatusUpdate = async (isActive: boolean) => {
      if (selectedRows.length === 0) return
      setDeleting(true)
      try {
          const ids = selectedRows.map(r => r.id)
          await updateProductsStatusBulk(ids, isActive)
          toast.success(`${ids.length} products marked as ${isActive ? 'Active' : 'Draft'}`)
          router.refresh()
      } catch (error) {
          toast.error("Failed to update product status")
      } finally {
          setDeleting(false)
      }
  }

  return (
    <div className="space-y-4">
      {selectedRows.length > 0 && (
          <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg border border-primary/20 animate-in fade-in slide-in-from-top-2">
              <span className="text-sm font-medium px-2">{selectedRows.length} selected</span>
              <div className="h-4 w-[1px] bg-border mx-2" />
              <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate(true)}>
                  <Check className="mr-2 h-4 w-4" /> Active
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkStatusUpdate(false)}>
                  <XCircle className="mr-2 h-4 w-4" /> Draft
              </Button>
              <Button size="sm" variant="destructive" onClick={() => setBulkDeleteIds(selectedRows.map(r => r.id))}>
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
              </Button>
          </div>
      )}
      <DataTable 
        columns={columns} 
        data={products} 
        showSearch={false} 
        filters={activeFilters}
        onSelectedRowsChange={setSelectedRows}
      />

      <AlertDialog open={!!deleteId || !!bulkDeleteIds} onOpenChange={() => { setDeleteId(null); setBulkDeleteIds(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              product and remove it from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e: React.MouseEvent) => {
                e.preventDefault()
                handleDelete()
              }}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
