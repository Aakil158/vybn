"use client"

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { X, Upload, Loader2, ImageIcon, ArrowLeftRight } from 'lucide-react'
import Image from 'next/image'
import { createClient } from '@/utils/supabase/client'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { MediaPicker } from '@/components/ui/media-picker'

interface MediaUploadProps {
  onChange: (value: string[]) => void
  value: string[]
  disabled?: boolean
  maxFiles?: number
  itemClassName?: string
  bucket?: 'product-gallery' | 'assets' | 'avatars' | 'blog-assets'
  folderName?: string
  compact?: boolean
}

export function MediaUpload({
  onChange,
  value,
  disabled,
  maxFiles = 5,
  itemClassName = "w-[200px] h-[200px]",
  bucket = 'product-gallery',
  folderName,
  compact = false
}: MediaUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const files = e.target.files
      if (!files || files.length === 0) return

      setIsUploading(true)
      const newUrls: string[] = []

      for (const file of Array.from(files)) {
          if(value.length + newUrls.length >= maxFiles) {
              toast.error(`Max ${maxFiles} images allowed`)
              break
          }

        const fileExt = file.name.split('.').pop()
        const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`
        
        // Clean folder name if provided
        const cleanFolder = folderName ? folderName.replace(/[^a-zA-Z0-9-]/g, '_') : ''
        const filePath = cleanFolder ? `${cleanFolder}/${fileName}` : fileName

        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(filePath, file)

        if (uploadError) {
          throw uploadError
        }

        const { data: { publicUrl } } = supabase.storage
          .from(bucket)
          .getPublicUrl(filePath)

        newUrls.push(publicUrl)
      }

      onChange([...value, ...newUrls])
      toast.success("Images uploaded")
    } catch (error) {
      console.error(error)
      toast.error("Something went wrong")
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const onDelete = (url: string) => {
    onChange(value.filter((current) => current !== url))
  }

  const isLimitReached = value.length >= maxFiles

  return (
    <div>
      <div className={cn("flex items-center gap-2 flex-wrap", !compact && "mb-4")}>
        {value.map((url) => (
          <div key={url} className={cn("relative rounded-md overflow-hidden border", itemClassName)}>
            <div className="z-10 absolute top-1 right-1">
              <Button type="button" onClick={() => onDelete(url)} variant="destructive" size="icon" className="h-5 w-5">
                <X className="h-3 w-3" />
              </Button>
            </div>
            <Image
              fill
              className="object-cover"
              alt="Media"
              src={url}
            />
          </div>
        ))}
      </div>
      
      {value.length === 2 && (
        <div className="mb-4">
           <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange([value[1], value[0]])}
            className="w-full"
          >
            <ArrowLeftRight className="h-4 w-4 mr-2" />
            Swap Order
          </Button>
        </div>
      )}
      
      {!isLimitReached && (
        <div className="mt-2 w-full">
            <MediaPicker 
                multiSelect 
                initialBucket={bucket}
                fixedBucket={true}
                initialPath={folderName ? [folderName.replace(/[^a-zA-Z0-9-]/g, '_')] : []}
                onSelect={(urls) => {
                    const existingUrls = new Set(value)
                    const uniqueNewUrls = urls.filter(url => !existingUrls.has(url))
                    
                    const remainingSlots = maxFiles - value.length
                    const finalNewUrls = uniqueNewUrls.slice(0, remainingSlots)
                    
                    if (uniqueNewUrls.length > remainingSlots) {
                        toast.error(`Only ${remainingSlots} more images allowed`)
                    }
                    onChange([...value, ...finalNewUrls])
                }}
                trigger={
                    <Button
                        type="button"
                        disabled={disabled}
                        variant="outline"
                        className={cn("w-full", compact ? "h-8 px-2" : "h-10")}
                    >
                        <ImageIcon className={cn("h-4 w-4", !compact && "mr-2")} /> 
                        {!compact && "Library"}
                    </Button>
                }
            />
        </div>
      )}

      {(!compact && !isLimitReached) && (
        <div className="text-xs text-muted-foreground mt-2">
          {value.length} / {maxFiles} images
        </div>
      )}
    </div>
  )
}
