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
import { MediaLibrary } from "@/components/admin/media-library"
import { ImageIcon } from "lucide-react"

interface MediaPickerProps {
  onSelect: (urls: string[]) => void
  multiSelect?: boolean
  trigger?: React.ReactNode
  initialBucket?: 'product-gallery' | 'assets' | 'avatars' | 'blog-assets'
  fixedBucket?: boolean
  initialPath?: string[]
}

export function MediaPicker({ 
  onSelect, 
  multiSelect = false, 
  trigger,
  initialBucket,
  fixedBucket,
  initialPath
}: MediaPickerProps) {
  const [open, setOpen] = useState(false)

  const handleSelect = (urls: string[]) => {
    onSelect(urls)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline">
            <ImageIcon className="mr-2 h-4 w-4" />
            Select Media
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-[95vw] lg:max-w-7xl h-[90vh] flex flex-col p-4 md:p-6">
        <DialogHeader className="mb-2">
          <DialogTitle>Media Library</DialogTitle>
          <DialogDescription className="text-xs">
            Choose assets from your library or upload new ones.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto">
            <MediaLibrary 
                onSelect={handleSelect} 
                multiSelect={multiSelect}
                initialBucket={initialBucket}
                fixedBucket={fixedBucket}
                initialPath={initialPath}
            />
        </div>
      </DialogContent>
    </Dialog>
  )
}
