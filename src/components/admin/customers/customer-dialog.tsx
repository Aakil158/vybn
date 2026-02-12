"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { CustomerForm } from "./customer-form"
import { User } from "@/lib/types/user"
import { useRouter } from "next/navigation"

interface CustomerDialogProps {
  children?: React.ReactNode
  initialData?: User | null
  mode?: "create" | "edit"
  onSuccess?: (customer: User) => void
}

export function CustomerDialog({ 
  children, 
  initialData, 
  mode = "create",
  onSuccess 
}: CustomerDialogProps) {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  const handleSuccess = (customer: User) => {
    setOpen(false)
    router.refresh()
    onSuccess?.(customer)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Customer
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Create Customer" : "Edit Customer"}</DialogTitle>
          <DialogDescription>
            {mode === "create" 
              ? "Add a new customer to your store." 
              : "Update customer profile details."}
          </DialogDescription>
        </DialogHeader>
        <CustomerForm initialData={initialData} onSuccess={handleSuccess} />
      </DialogContent>
    </Dialog>
  )
}
