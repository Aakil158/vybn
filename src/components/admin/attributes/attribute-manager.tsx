"use client"

import { useState, useEffect } from "react"
import { Attribute, AttributeInputType, getAttributes, createAttribute, updateAttribute, deleteAttribute } from "@/lib/services/attributes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Plus, Edit2, Trash2 } from 'lucide-react'
import { slugify } from '@/lib/utils'
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DataTable } from "@/components/ui/data-table"
import { createColumns } from "./columns"

export function AttributeManager() {
  const [attributes, setAttributes] = useState<Attribute[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingAttribute, setEditingAttribute] = useState<Attribute | null>(null)
  
  // Form State
  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [values, setValues] = useState<{ key: string, value: string }[]>([])
  const [newKey, setNewKey] = useState("")
  const [newValue, setNewValue] = useState("")
  const [inputType, setInputType] = useState<AttributeInputType>('text')
  const [saving, setSaving] = useState(false)
  const [editingValueIndex, setEditingValueIndex] = useState<number | null>(null)

  const fetchAttributes = async () => {
    setLoading(true)
    const data = await getAttributes()
    setAttributes(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchAttributes()
  }, [])

  const handleOpenDialog = (attribute?: Attribute) => {
    if (attribute) {
      setEditingAttribute(attribute)
      setName(attribute.name)
      // Convert Record -> Array for editing
      setValues(Object.entries(attribute.values || {}).map(([k, v]) => ({ key: k, value: v })))
      setInputType(attribute.input_type || 'text')
      setSlug(attribute.slug || "")
    } else {
      setEditingAttribute(null)
      setName("")
      setSlug("")
      setValues([])
      setInputType('text')
    }
    setNewKey("")
    setNewValue("")
    setEditingValueIndex(null)
    setIsDialogOpen(true)
  }

  const handleEditValue = (index: number) => {
    const val = values[index]
    setNewKey(val.key)
    setNewValue(val.value)
    setEditingValueIndex(index)
  }

  const handleAddValue = () => {
    if (newKey.trim() && newValue.trim()) {
      let finalValue = newValue.trim()

      if (inputType === 'color') {
        // Remove any existing hash or invalid chars to normalize
        let hex = finalValue.replace(/[^0-9A-Fa-f]/g, '')
        
        if (hex.length < 3 || hex.length > 6) {
           return toast.error("Hex code must be 3 or 6 characters")
        }
        
        finalValue = '#' + hex
      }

      if (editingValueIndex !== null) {
        const newValues = [...values]
        newValues[editingValueIndex] = { key: newKey.trim(), value: finalValue }
        setValues(newValues)
        setEditingValueIndex(null)
      } else if (!values.some(v => v.key === newKey.trim())) {
        setValues([...values, { key: newKey.trim(), value: finalValue }])
      } else {
        return toast.error("Key already exists")
      }
      setNewKey("")
      setNewValue("")
    }
  }
  
  const handleRemoveValue = (index: number) => {
      const newValues = [...values]
      newValues.splice(index, 1)
      setValues(newValues)
  }

  const handleSave = async () => {
    if (!name.trim()) return toast.error("Name is required")
    if (!slug.trim()) return toast.error("Slug is required")
    if (values.length === 0) return toast.error("At least one value is required")

    setSaving(true)
    try {
      // Convert array back to record
      const valuesRecord: Record<string, string> = {}
      values.forEach(v => {
        valuesRecord[v.key] = v.value
      })

      if (editingAttribute) {
        await updateAttribute(editingAttribute.id, name, slug, valuesRecord, inputType)
        toast.success("Attribute updated")
      } else {
        await createAttribute(name, slug, valuesRecord, inputType)
        toast.success("Attribute created")
      }
      setIsDialogOpen(false)
      fetchAttributes() // Updated call
    } catch (error) {
      console.error(error)
      toast.error("Failed to save attribute")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if(!confirm("Are you sure? This might affect products using this attribute.")) return
    try {
      await deleteAttribute(id)
      toast.success("Attribute deleted")
      fetchAttributes() // Updated call
    } catch (error) {
       console.error(error)
       toast.error("Failed to delete attribute")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">Global Attributes</h2>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="mr-2 h-4 w-4" /> Add Attribute
        </Button>
      </div>

      <DataTable 
        columns={createColumns(handleOpenDialog, handleDelete)} 
        data={attributes} 
        searchKey="name" 
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] md:max-w-[800px] max-h-[90vh] flex flex-col p-0 gap-0">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle>{editingAttribute ? "Edit Attribute" : "Create Attribute"}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto p-6 pt-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Attribute Name</Label>
                <Input 
                  placeholder="e.g. Color, Size" 
                  value={name} 
                  onChange={(e) => {
                    setName(e.target.value)
                    if (!editingAttribute && !slug) {
                        setSlug(slugify(e.target.value))
                    }
                  }} 
                />
              </div>

              <div className="space-y-2">
                <Label>Slug</Label>
                <div className="relative">
                    <Input 
                    placeholder="attribute-slug" 
                    value={slug} 
                    onChange={(e) => setSlug(e.target.value)}
                    onBlur={(e) => setSlug(slugify(e.target.value))}
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 text-xs text-muted-foreground hover:text-foreground"
                        onClick={() => setSlug(slugify(name))}
                    >
                        Generate
                    </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Input Type</Label>
                <Select value={inputType} onValueChange={(val) => setInputType(val as AttributeInputType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="color">Color (Hex Code)</SelectItem>
                    <SelectItem value="radio">Radio Button</SelectItem>
                    <SelectItem value="checkbox">Checkbox</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {inputType === 'color' && 'Keys are color names (e.g. Red), Values are hex codes (e.g. #FF0000)'}
                  {inputType === 'radio' && 'Single selection from options'}
                  {inputType === 'checkbox' && 'Multiple selection allowed'}
                  {inputType === 'text' && 'Free text input'}
                </p>
              </div>
              
              <div className="space-y-2">
                  <Label>Values (Key - Value)</Label>
                  <div className="flex gap-2 items-end">
                      <div className="grid gap-1 flex-1">
                        <Label className="text-xs text-muted-foreground font-normal">Display Name</Label>
                        <Input 
                            placeholder="e.g. Red" 
                            value={newKey} 
                            onChange={(e) => setNewKey(e.target.value)}
                        />
                      </div>
                      <div className="grid gap-1 flex-1">
                        <Label className="text-xs text-muted-foreground font-normal">
                            {inputType === 'color' ? "Hex Code" : "Value / ID"}
                        </Label>
                        <Input 
                            placeholder={inputType === 'color' ? "#FF0000" : "red-variant"}
                            value={newValue} 
                            onChange={(e) => setNewValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddValue()}
                        />
                      </div>
                      <Button type="button" onClick={handleAddValue} variant="secondary">
                          {editingValueIndex !== null ? "Update" : "Add"}
                      </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-4 p-4 border rounded-lg bg-muted/20 min-h-[100px] content-start">
                      {values.length === 0 && (
                          <div className="w-full text-center text-sm text-muted-foreground py-8">
                              No values added yet.
                          </div>
                      )}
                      {values.map((val, idx) => (
                          <Badge key={idx} variant="outline" className="gap-2 pl-2 pr-1 py-1.5 h-8 bg-background">
                              {inputType === 'color' && (
                                <div 
                                  className="w-4 h-4 rounded-full border shadow-sm shrink-0" 
                                  style={{backgroundColor: val.value.startsWith('#') ? val.value : `#${val.value}`}} 
                                />
                            )}
                              <span className="font-semibold">{val.key}</span>
                              <span className="text-muted-foreground font-mono text-xs opacity-70 border-l pl-2 ml-1">
                                {val.value}
                              </span>
                              <div className="flex items-center gap-1 ml-1 border-l pl-1">
                                <div 
                                    className="cursor-pointer hover:bg-primary/10 rounded p-1 transition-colors"
                                    onClick={() => handleEditValue(idx)}
                                >
                                    <Edit2 className="h-3 w-3 text-muted-foreground hover:text-primary" />
                                </div>
                                <div 
                                    className="cursor-pointer hover:bg-destructive/10 rounded p-1 transition-colors"
                                    onClick={() => handleRemoveValue(idx)}
                                >
                                    <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                                </div>
                              </div>
                          </Badge>
                      ))}
                  </div>
              </div>
            </div>
          </div>
          <DialogFooter className="p-6 pt-2 border-t bg-muted/10">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editingAttribute ? "Update Attribute" : "Create Attribute"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
