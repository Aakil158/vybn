"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { slugify } from '@/lib/utils'
import { Plus, Edit, Trash2, FolderTree, Image as ImageIcon, GripVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { DataTable } from "@/components/ui/data-table"
import { createColumns } from "@/components/admin/categories/columns"
import { Category, getCategories } from '@/lib/services/categories'
import { MediaPicker } from '@/components/ui/media-picker'
import Image from 'next/image'
import { X } from 'lucide-react'

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [isOpen, setIsOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    parent_id: '',
    image_url: '',
    display_order: 0,
    is_active: true,
    seo_title: '',
    seo_description: ''
  })

  useEffect(() => {
    fetchCategories()
  }, [])

  async function fetchCategories() {
    setLoading(true)
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('display_order')
      .order('name')
    
    if (error) {
      toast.error('Failed to fetch categories')
    } else {
      setCategories(data || [])
    }
    setLoading(false)
  }

  // function generateSlug(name: string) {
  //   return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  // }

  function resetForm() {
    setFormData({
      name: '',
      slug: '',
      description: '',
      parent_id: '',
      image_url: '',
      display_order: categories.length,
      is_active: true,
      seo_title: '',
      seo_description: ''
    })
    setEditing(null)
  }

  function openEdit(category: Category) {
    setEditing(category)
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      parent_id: category.parent_id || '',
      image_url: category.image_url || '',
      display_order: category.display_order,
      is_active: category.is_active,
      seo_title: category.seo_title || '',
      seo_description: category.seo_description || ''
    })
    setIsOpen(true)
  }

  async function handleSave() {
    if (!formData.name || !formData.slug) {
      toast.error('Name and slug are required')
      return
    }

    setSaving(true)
    try {
      const payload = {
        ...formData,
        parent_id: formData.parent_id || null
      }

      if (editing) {
        const { error } = await supabase
          .from('categories')
          .update(payload)
          .eq('id', editing.id)
        
        if (error) throw error
        toast.success('Category updated')
      } else {
        const { error } = await supabase
          .from('categories')
          .insert(payload)
        
        if (error) throw error
        toast.success('Category created')
      }

      fetchCategories()
      setIsOpen(false)
      resetForm()
    } catch (error: any) {
      toast.error(error.message || 'Failed to save category')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this category? Products in this category will be unassigned.')) return
    
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete category')
    } else {
      toast.success('Category deleted')
      fetchCategories()
    }
  }

  async function toggleActive(category: Category) {
    const { error } = await supabase
      .from('categories')
      .update({ is_active: !category.is_active })
      .eq('id', category.id)
    
    if (!error) fetchCategories()
  }

  const parentCategories = categories.filter(c => !c.parent_id)

  return (
    <div className="container p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-widest">Categories</h1>
          <p className="text-muted-foreground">Organize products into categories and subcategories.</p>
        </div>
        <Button onClick={() => { resetForm(); setIsOpen(true); }}>
          <Plus className="mr-2 h-4 w-4" /> Add Category
        </Button>
      </div>

      <DataTable 
        columns={createColumns(openEdit, handleDelete, toggleActive, categories)} 
        data={categories} 
        searchKey="name" 
      />

      <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Category' : 'Add Category'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input 
                  value={formData.name}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    name: e.target.value,
                    slug: editing ? formData.slug : slugify(e.target.value)
                  })}
                  placeholder="Summer Collection"
                />
              </div>
              <div className="space-y-2">
                <Label>Slug *</Label>
                <Input 
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  onBlur={(e) => setFormData({ ...formData, slug: slugify(e.target.value) })}
                  placeholder="summer-collection"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea 
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Short description for this category..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Parent Category</Label>
                <Select 
                  value={formData.parent_id} 
                  onValueChange={(v) => setFormData({ ...formData, parent_id: v === 'none' ? '' : v })}
                >
                  <SelectTrigger><SelectValue placeholder="None (top level)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (top level)</SelectItem>
                    {parentCategories.filter(c => c.id !== editing?.id).map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Display Order</Label>
                <Input 
                  type="number"
                  value={formData.display_order}
                  onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label>Category Image</Label>
              {formData.image_url ? (
                <div className="relative w-full aspect-video rounded-lg overflow-hidden border bg-muted group">
                  <Image 
                    src={formData.image_url} 
                    alt="Category background" 
                    fill 
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <MediaPicker 
                      onSelect={(urls) => setFormData({ ...formData, image_url: urls[0] })}
                      trigger={
                        <Button variant="secondary" size="sm" className="h-8">Change Image</Button>
                      }
                    />
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => setFormData({ ...formData, image_url: '' })}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <MediaPicker 
                  onSelect={(urls) => setFormData({ ...formData, image_url: urls[0] })}
                  trigger={
                    <Button variant="outline" className="w-full h-32 border-dashed flex flex-col gap-2 hover:border-primary/50 hover:bg-primary/5 transition-all">
                      <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      <span className="text-sm font-medium">Select Category Image</span>
                      <span className="text-xs text-muted-foreground">Used as featured image in mega menu</span>
                    </Button>
                  }
                />
              )}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Or Enter URL</Label>
                <Input 
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://..."
                  className="h-8 text-xs"
                />
              </div>
            </div>

            <div className="border-t pt-4 mt-2">
              <h4 className="font-medium mb-3">SEO Settings</h4>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>SEO Title</Label>
                  <Input 
                    value={formData.seo_title}
                    onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                    placeholder="Title for search engines"
                  />
                </div>
                <div className="space-y-2">
                  <Label>SEO Description</Label>
                  <Textarea 
                    value={formData.seo_description}
                    onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                    placeholder="Description for search engines..."
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Switch 
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label>Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsOpen(false); resetForm(); }}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : (editing ? 'Update' : 'Create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
