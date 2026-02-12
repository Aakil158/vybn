"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { HomeSection } from "@/lib/services/home-sections"
import { HomeSectionForm } from "./HomeSectionForm"
import { Plus } from "lucide-react"

interface HomeSectionDialogProps {
  initialData?: HomeSection | null
  trigger?: React.ReactNode
  onOpenChange?: (open: boolean) => void
  onSuccess?: () => void
}

export function HomeSectionDialog({ 
  initialData, 
  trigger,
  onOpenChange,
  onSuccess 
}: HomeSectionDialogProps) {
  const [open, setOpen] = useState(false)

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    onOpenChange?.(newOpen)
  }

  const handleSuccess = (section: HomeSection) => {
    setOpen(false)
    onSuccess?.()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Section
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? "Edit Section" : "Add New Section"}</DialogTitle>
          <DialogDescription>
            {initialData ? "Update the details of this home page section." : "Add a new section to your home page."}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <HomeSectionForm 
            initialData={initialData} 
            onSuccess={handleSuccess} 
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
