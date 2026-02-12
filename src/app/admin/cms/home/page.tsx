"use client"

import { useEffect, useState } from "react"
import { getHomeSections, HomeSection, deleteHomeSection, updateHomeSection, reorderHomeSections } from "@/lib/services/home-sections"
import { HomeSectionDialog } from "@/components/admin/cms/HomeSectionDialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2, GripVertical, ArrowUp, ArrowDown, Video } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"

export default function HomeSectionsPage() {
  const [sections, setSections] = useState<HomeSection[]>([])
  const [loading, setLoading] = useState(true)

  const fetchSections = async () => {
    setLoading(true)
    const data = await getHomeSections()
    setSections(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchSections()
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this section?")) return
    try {
      await deleteHomeSection(id)
      toast.success("Section deleted")
      fetchSections()
    } catch (error) {
      toast.error("Failed to delete section")
    }
  }

  const handleToggleActive = async (section: HomeSection) => {
    try {
      await updateHomeSection(section.id, { active: !section.active })
      toast.success(`Section ${section.active ? 'deactivated' : 'activated'}`)
      fetchSections()
    } catch (error) {
      toast.error("Failed to update status")
    }
  }

  const moveSection = async (index: number, direction: 'up' | 'down') => {
      const newSections = [...sections]
      const targetIndex = direction === 'up' ? index - 1 : index + 1
      
      if (targetIndex < 0 || targetIndex >= newSections.length) return

      const temp = newSections[index]
      newSections[index] = newSections[targetIndex]
      newSections[targetIndex] = temp
      
      // Optimistic update
      setSections(newSections)

      // Sync with DB
      const reorderPayload = newSections.map((s, i) => ({ id: s.id, position: i }))
      try {
          await reorderHomeSections(reorderPayload)
      } catch (error) {
          toast.error("Failed to reorder")
          fetchSections() // Revert on error
      }
  }

  if (loading) {
      return <div>Loading sections...</div>
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Home Page</h2>
          <p className="text-muted-foreground">Manage the content sections on your home page.</p>
        </div>
        <HomeSectionDialog onSuccess={fetchSections} />
      </div>

      <div className="grid gap-4">
        {sections.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
                No sections found. Create one to get started.
            </div>
        ) : (
            sections.map((section, index) => (
                <Card key={section.id} className="overflow-hidden">
                    <div className="flex flex-col sm:flex-row">
                        <div className="relative flex flex-shrink-0">
                            <div className="relative w-32 sm:w-48 h-32 bg-slate-100 border-r">
                                {(() => {
                                    let displayImage = section.image_url
                                    if (!displayImage && section.section_type === 'category_showcase' && section.content_data && section.content_data.length > 0) {
                                        displayImage = section.content_data[0].image
                                    }

                                    if (displayImage) {
                                        return (
                                            <Image
                                                src={displayImage}
                                                alt={section.title || "Section Preview"}
                                                fill
                                                className="object-cover"
                                            />
                                        )
                                    }
                                    return (
                                        <div className="flex items-center justify-center h-full text-[10px] text-muted-foreground">No Image</div>
                                    )
                                })()}
                                <div className="absolute bottom-1 left-1">
                                    <Badge variant="secondary" className="text-[8px] h-3 px-1 bg-black/50 text-white border-none">DESKTOP</Badge>
                                </div>
                            </div>
                            {section.mobile_image_url && (
                                <div className="relative w-24 h-32 bg-slate-200 border-r shadow-inner">
                                    <Image
                                        src={section.mobile_image_url}
                                        alt="Mobile Preview"
                                        fill
                                        className="object-cover"
                                    />
                                    <div className="absolute bottom-1 left-1">
                                        <Badge variant="secondary" className="text-[8px] h-3 px-1 bg-black/50 text-white border-none uppercase">Mobile</Badge>
                                    </div>
                                </div>
                            )}
                            <div className="absolute top-2 left-2 flex gap-1">
                                <Badge variant={section.section_type === 'hero' ? 'default' : 'secondary'} className="text-[10px] h-4">
                                    {section.section_type}
                                </Badge>
                                {section.video_url && (
                                    <Badge variant="outline" className="text-[10px] h-4 bg-white/80">
                                        <Video className="h-2 w-2 mr-1" /> Video
                                    </Badge>
                                )}
                            </div>
                        </div>
                        <div className="flex-1 p-4 flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-semibold text-lg">
                                        {section.title || (section.section_type === 'category_showcase' ? "Category Showcase" : "Untitled Section")}
                                    </h3>
                                    <p className="text-sm text-muted-foreground">{section.subtitle}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge variant={section.active ? 'outline' : 'destructive'} className={section.active ? "text-green-600 border-green-200 bg-green-50" : ""}>
                                        {section.active ? 'Active' : 'Inactive'}
                                    </Badge>
                                </div>
                            </div>
                            
                            <div className="flex items-center justify-between mt-4">
                                <div className="flex items-center gap-2">
                                    <Button variant="ghost" size="icon" disabled={index === 0} onClick={() => moveSection(index, 'up')}>
                                        <ArrowUp className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" disabled={index === sections.length - 1} onClick={() => moveSection(index, 'down')}>
                                        <ArrowDown className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" onClick={() => handleToggleActive(section)}>
                                        {section.active ? 'Deactivate' : 'Activate'}
                                    </Button>
                                    <HomeSectionDialog 
                                        initialData={section}
                                        onSuccess={fetchSections}
                                        trigger={
                                            <Button variant="outline" size="sm">
                                                <Edit className="mr-2 h-4 w-4" /> Edit
                                            </Button>
                                        }
                                    />
                                    <Button variant="destructive" size="sm" onClick={() => handleDelete(section.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>
            ))
        )}
      </div>
    </div>
  )
}
