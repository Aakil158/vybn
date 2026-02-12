"use client"

import { useState, useEffect } from 'react'
import { Plus, MapPin, Store, Trash2, Edit, Phone, Mail, Clock, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { createClient } from '@/utils/supabase/client'
import { toast } from 'sonner'

import { Address } from '@/lib/types/user'

interface Branch {
  id: string
  branch_name: string
  branch_code: string
  address_id?: string
  address?: Address
  contact_person?: string
  phone?: string
  email?: string
  number_of_counters?: number
  gst_number?: string
  is_active: boolean
  created_at: string
}

export default function BranchManagementPage() {
  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)
  const [isOpen, setIsOpen] = useState(false)
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  // Form State
  const [formData, setFormData] = useState({
    branch_name: '',
    branch_code: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
    contact_person: '',
    phone: '',
    email: '',
    number_of_counters: 1,
    gst_number: '',
    is_active: true
  })

  useEffect(() => {
    fetchBranches()
  }, [])

  async function fetchBranches() {
    setLoading(true)
    const { data, error } = await supabase
      .from('branches')
      // @ts-ignore
      .select('*, address:addresses(*)')
      .order('created_at', { ascending: false })

    if (error) {
      toast.error('Failed to fetch branches')
      console.error(error)
    } else {
      setBranches(data || [])
    }
    setLoading(false)
  }

  function resetForm() {
    setFormData({
      branch_name: '',
      branch_code: '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      pincode: '',
      contact_person: '',
      phone: '',
      email: '',
      number_of_counters: 1,
      gst_number: '',
      is_active: true
    })
    setEditingBranch(null)
  }

  function openEditDialog(branch: Branch) {
    setEditingBranch(branch)
    setFormData({
      branch_name: branch.branch_name || '',
      branch_code: branch.branch_code || '',
      address_line1: branch.address?.address_line1 || '',
      address_line2: branch.address?.address_line2 || '',
      city: branch.address?.city || '',
      state: branch.address?.state || '',
      pincode: branch.address?.pincode || '',
      contact_person: branch.contact_person || '',
      phone: branch.phone || '',
      email: branch.email || '',
      number_of_counters: branch.number_of_counters || 1,
      gst_number: branch.gst_number || '',
      is_active: branch.is_active
    })
    setIsOpen(true)
  }

  async function handleSave() {
    if (!formData.branch_name || !formData.branch_code) {
      toast.error('Branch name and code are required')
      return
    }

    setSaving(true)
    try {
      // 1. Handle Address
      let addressId = editingBranch?.address_id

      const addressData = {
        address_line1: formData.address_line1,
        address_line2: formData.address_line2,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        country: 'India',
        address_type: 'other' as const,
        full_name: formData.branch_name, // Use branch name for address name
        phone: formData.phone,
        email: formData.email,
      }

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Unauthorized')

      if (addressId) {
        // Update existing address
        const { error: addressError } = await supabase
          .from('addresses')
          .update(addressData)
          .eq('id', addressId)

        if (addressError) throw addressError
      } else {
        // Create new address
        const { data: newAddress, error: addressError } = await supabase
          .from('addresses')
          .insert({
            ...addressData,
            user_id: user.id
          })
          .select('id')
          .single()

        if (addressError) throw addressError
        addressId = newAddress.id
      }

      // 2. Handle Branch
      const branchData = {
        branch_name: formData.branch_name,
        branch_code: formData.branch_code,
        address_id: addressId,
        contact_person: formData.contact_person,
        phone: formData.phone,
        email: formData.email,
        number_of_counters: formData.number_of_counters,
        gst_number: formData.gst_number,
        is_active: formData.is_active
      }

      if (editingBranch) {
        // Update
        const { error } = await supabase
          .from('branches')
          .update(branchData)
          .eq('id', editingBranch.id)

        if (error) throw error
        toast.success('Branch updated successfully')
      } else {
        // Create
        const { error } = await supabase
          .from('branches')
          .insert(branchData)

        if (error) throw error
        toast.success('Branch created successfully')
      }

      fetchBranches()
      setIsOpen(false)
      resetForm()
    } catch (error: any) {
      toast.error(error.message || 'Failed to save branch')
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this branch? This action cannot be undone.')) return

    const { error } = await supabase
      .from('branches')
      .delete()
      .eq('id', id)

    if (error) {
      toast.error('Failed to delete branch')
    } else {
      toast.success('Branch deleted')
      fetchBranches()
    }
  }

  async function toggleActive(branch: Branch) {
    const { error } = await supabase
      .from('branches')
      .update({ is_active: !branch.is_active })
      .eq('id', branch.id)

    if (error) {
      toast.error('Failed to update status')
    } else {
      fetchBranches()
    }
  }

  return (
    <div className="container p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-widest">Branch Management</h1>
          <p className="text-muted-foreground">Manage physical store locations and POS terminals.</p>
        </div>

        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Add Branch</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBranch ? 'Edit Branch' : 'Add New Branch'}</DialogTitle>
              <DialogDescription>
                {editingBranch ? 'Update branch details.' : 'Enter the details of the new store location.'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="branch_name">Branch Name *</Label>
                  <Input
                    id="branch_name"
                    value={formData.branch_name}
                    onChange={(e) => setFormData({ ...formData, branch_name: e.target.value })}
                    placeholder="Main Store"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="branch_code">Branch Code *</Label>
                  <Input
                    id="branch_code"
                    value={formData.branch_code}
                    onChange={(e) => setFormData({ ...formData, branch_code: e.target.value.toUpperCase() })}
                    placeholder="MAIN01"
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <Label>Address Line 1</Label>
                <Input
                  value={formData.address_line1}
                  onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
                  placeholder="123 Market Street"
                />
              </div>
              <div className="space-y-2">
                <Label>Address Line 2</Label>
                <Input
                  value={formData.address_line2}
                  onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
                  placeholder="Floor 2, Shop 5"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>State</Label>
                  <Input
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Pincode</Label>
                  <Input
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                  />
                </div>
              </div>

              {/* Contact */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Contact Person</Label>
                  <Input
                    value={formData.contact_person}
                    onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>GST Number</Label>
                  <Input
                    value={formData.gst_number}
                    onChange={(e) => setFormData({ ...formData, gst_number: e.target.value })}
                  />
                </div>
              </div>

              {/* Configuration */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Number of Counters</Label>
                  <Input
                    type="number"
                    min="1"
                    value={formData.number_of_counters}
                    onChange={(e) => setFormData({ ...formData, number_of_counters: parseInt(e.target.value) || 1 })}
                  />
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <Switch
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                  />
                  <Label>Active</Label>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsOpen(false); resetForm(); }}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : (editingBranch ? 'Update' : 'Create')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-6 bg-secondary rounded w-3/4" />
                <div className="h-4 bg-secondary rounded w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-secondary rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : branches.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Store className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No branches configured yet</p>
            <Button onClick={() => setIsOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Your First Branch
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {branches.map((branch) => (
            <Card key={branch.id} className={!branch.is_active ? 'opacity-60' : ''}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Store className="h-5 w-5 flex-shrink-0" />
                      <span className="truncate">{branch.branch_name}</span>
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <span className="font-mono text-xs">{branch.branch_code}</span>
                    </CardDescription>
                  </div>
                  <Badge variant={branch.is_active ? "default" : "secondary"}>
                    {branch.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-sm space-y-2 text-muted-foreground">
                  {branch.address && (
                    <div className="flex items-start gap-2">
                      <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                      <span>
                        {[
                          branch.address.address_line1,
                          branch.address.city,
                          branch.address.state
                        ].filter(Boolean).join(', ')}
                        {branch.address.pincode && ` - ${branch.address.pincode}`}
                      </span>
                    </div>
                  )}
                  {branch.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5" />
                      <span>{branch.phone}</span>
                    </div>
                  )}
                  {branch.contact_person && (
                    <div className="flex items-center gap-2">
                      <Users className="h-3.5 w-3.5" />
                      <span>{branch.contact_person}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{branch.number_of_counters || 1} Counter(s)</span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openEditDialog(branch)}>
                    <Edit className="h-3.5 w-3.5 mr-1" /> Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleActive(branch)}
                  >
                    {branch.is_active ? 'Disable' : 'Enable'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDelete(branch.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
