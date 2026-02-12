import { MediaLibrary } from "@/components/admin/media-library"

export default function MediaLibraryPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
           <h2 className="text-3xl font-bold tracking-tight">Media Library</h2>
           <p className="text-muted-foreground">Manage your product images and other assets</p>
        </div>
      </div>

      <MediaLibrary multiSelect />
    </div>
  )
}
