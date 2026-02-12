"use client"

import React, { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import { User } from '@supabase/supabase-js'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useRouter, useSearchParams } from 'next/navigation'
import { Package, User as UserIcon, MapPin, LogOut, Heart, Trash2, Plus, Edit, ShoppingBag, Camera } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AddressForm, AddressFormValues } from "@/components/common/address-form"

interface Order {
  id: string
  order_number: string
  order_status: string
  payment_status: string
  total_amount: number
  created_at: string
  order_items: {
    product_name: string
    quantity: number
    unit_price: number
  }[]
}

interface Address {
  id: string
  address_type: string
  // Full address schema
  full_name: string
  phone: string
  address_line1: string
  address_line2?: string
  city: string
  state: string
  pincode: string
  is_default: boolean
}

interface WishlistItem {
  id: string
  product_id: string
  product: {
    id: string
    name: string
    slug: string
    selling_price: number
    images: { url: string }[]
  }
}

export default function AccountPage() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<any>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [addresses, setAddresses] = useState<Address[]>([])
  const [wishlist, setWishlist] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [addressDialogOpen, setAddressDialogOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  
  const supabase = createClient()
  const router = useRouter()
  const searchParams = useSearchParams()
  const defaultTab = searchParams.get('tab') || 'overview'

  // Form state for profile
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')

  // Form state for address


  // Avatar State
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const avatarInputRef = React.useRef<HTMLInputElement>(null)

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!e.target.files || e.target.files.length === 0 || !user) return
      setUploadingAvatar(true)
      
      const file = e.target.files[0]
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}-${Date.now()}.${fileExt}`
      const filePath = `${fileName}`
      
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file)
      
      if (uploadError) throw uploadError
      
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)
        
      const { error: updateError } = await supabase
        .from('users')
        .update({ profile_image_url: publicUrl })
        .eq('id', user.id)
        
      if (updateError) throw updateError
      
      setProfile({ ...profile, profile_image_url: publicUrl })
      toast.success('Avatar updated')
    } catch (error: any) {
      console.error(error)
      toast.error('Failed to update avatar')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const fetchData = useCallback(async (userId: string) => {
    // Fetch orders
    const { data: ordersData } = await supabase
      .from('orders')
      .select(`
        id, order_number, order_status, payment_status, total_amount, created_at,
        order_items(product_name, quantity, unit_price)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10)
    
    if (ordersData) setOrders(ordersData)

    // Fetch addresses
    const { data: addressesData } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
    
    if (addressesData) setAddresses(addressesData)

    // Fetch wishlist
    const { data: wishlistData } = await supabase
      .from('wishlist')
      .select(`
        id, product_id,
        product:products(id, name, slug, selling_price, images:product_media(url))
      `)
      .eq('user_id', userId)
    
    if (wishlistData) setWishlist(wishlistData as any)
  }, [supabase])


  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login?redirect=/account')
        return
      }
      setUser(user)
      
      // Fetch profile
      const { data } = await supabase.from('users').select('*').eq('id', user.id).single()
      if (data) {
        setProfile(data)
        setFullName(data.full_name || '')
        setPhone(data.phone || '')
      }
      
      // Fetch related data
      await fetchData(user.id)
      
      setLoading(false)
    }
    getUser()
  }, [supabase, router, fetchData])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const handleSaveProfile = async () => {
    if (!user) return
    setSaving(true)
    
    const { error } = await supabase
      .from('users')
      .update({ full_name: fullName, phone: phone })
      .eq('id', user.id)
    
    if (error) {
      toast.error('Failed to update profile')
    } else {
      toast.success('Profile updated successfully')
      setProfile({ ...profile, full_name: fullName, phone: phone })
    }
    setSaving(false)
  }

  const openAddressDialog = (address?: Address) => {
    setEditingAddress(address || null)
    setAddressDialogOpen(true)
  }

  const handleSaveAddress = async (data: AddressFormValues) => {
    if (!user) return
    setSaving(true)

    try {
      // Map form data to DB schema (postal_code -> pincode)
      const dbData = {
        ...data,
        pincode: data.postal_code,
        user_id: user.id
      }
      // Remove postal_code as it's not in DB
      delete (dbData as any).postal_code
      delete (dbData as any).country // DB doesn't have country column based on interface

      if (editingAddress) {
        const { error } = await supabase
          .from('addresses')
          .update(dbData)
          .eq('id', editingAddress.id)
        
        if (error) throw error
        toast.success('Address updated')
      } else {
        const { error } = await supabase
          .from('addresses')
          .insert(dbData)
        
        if (error) throw error
        toast.success('Address added')
      }
      
      setAddressDialogOpen(false)
      fetchData(user.id)
    } catch (error: any) {
      toast.error(error.message || 'Failed to save address')
    }
    setSaving(false)
  }

  const handleDeleteAddress = async (id: string) => {
    if (!confirm('Delete this address?')) return
    
    const { error } = await supabase.from('addresses').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete address')
    } else {
      toast.success('Address deleted')
      setAddresses(addresses.filter(a => a.id !== id))
    }
  }

  const handleRemoveFromWishlist = async (id: string) => {
    const { error } = await supabase.from('wishlist').delete().eq('id', id)
    if (!error) {
      setWishlist(wishlist.filter(w => w.id !== id))
      toast.success('Removed from wishlist')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'bg-green-100 text-green-800'
      case 'shipped': return 'bg-blue-100 text-blue-800'
      case 'processing': return 'bg-yellow-100 text-yellow-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="container px-4 py-12 max-w-5xl">
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-secondary rounded w-48" />
          <div className="flex flex-col md:flex-row gap-6">
            <div className="w-full md:w-60 space-y-2">
              <div className="h-10 bg-secondary rounded" />
              <div className="h-10 bg-secondary rounded" />
              <div className="h-10 bg-secondary rounded" />
            </div>
            <div className="flex-1 h-64 bg-secondary rounded" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container px-4 py-8 md:py-12 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl md:text-3xl font-black uppercase tracking-widest">My Account</h1>
        <Button variant="outline" onClick={handleSignOut} size="sm" className="text-destructive border-destructive hover:bg-destructive/10 w-fit">
          <LogOut className="mr-2 h-4 w-4" /> Sign Out
        </Button>
      </div>

      {/* Tabs Layout */}
      <Tabs defaultValue={defaultTab} className="w-full">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          {/* Sidebar Navigation */}
          <div className="w-full md:w-56 flex-shrink-0 overflow-x-auto">
            <TabsList className="flex md:flex-col h-auto justify-start gap-1 bg-secondary/50 md:bg-transparent w-max md:w-full p-1 md:p-0 rounded-lg md:rounded-none">
              <TabsTrigger value="overview" className="justify-center md:justify-start md:w-full whitespace-nowrap data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-3 md:px-4 py-2 md:py-2.5 text-sm">
                <UserIcon className="h-4 w-4 md:mr-2" />
                <span className="hidden md:inline">Overview</span>
              </TabsTrigger>
              <TabsTrigger value="orders" className="justify-center md:justify-start md:w-full whitespace-nowrap data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-3 md:px-4 py-2 md:py-2.5 text-sm">
                <Package className="h-4 w-4 md:mr-2" />
                <span className="hidden md:inline">Orders</span>
              </TabsTrigger>
              <TabsTrigger value="addresses" className="justify-center md:justify-start md:w-full whitespace-nowrap data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-3 md:px-4 py-2 md:py-2.5 text-sm">
                <MapPin className="h-4 w-4 md:mr-2" />
                <span className="hidden md:inline">Addresses</span>
              </TabsTrigger>
              <TabsTrigger value="wishlist" className="justify-center md:justify-start md:w-full whitespace-nowrap data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-3 md:px-4 py-2 md:py-2.5 text-sm">
                <Heart className="h-4 w-4 md:mr-2" />
                <span className="hidden md:inline">Wishlist</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Content Area */}
          <div className="flex-1 min-w-0">
            {/* Overview Tab */}
            <TabsContent value="overview" className="mt-0 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Profile Details</CardTitle>
                    <CardDescription>Manage your personal information.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Avatar Upload */}
                    <div className="flex flex-col items-center justify-center">
                        <div className="relative group cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
                            <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-border shadow-sm relative">
                                {profile?.profile_image_url ? (
                                    <Image 
                                        src={profile.profile_image_url} 
                                        alt="Avatar" 
                                        fill 
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="h-full w-full bg-secondary flex items-center justify-center text-3xl font-bold text-muted-foreground">
                                        {(fullName?.[0] || user?.email?.[0] || 'U').toUpperCase()}
                                    </div>
                                )}
                            </div>
                            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera className="h-8 w-8 text-white" />
                            </div>
                            <input 
                                type="file" 
                                className="hidden" 
                                ref={avatarInputRef}
                                accept="image/*"
                                onChange={handleAvatarUpload}
                                disabled={uploadingAvatar}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">Click to change avatar</p>
                    </div>

                    <div className="grid gap-2">
                      <Label>Email</Label>
                      <Input value={user?.email || ''} disabled />
                    </div>
                    <div className="grid gap-2">
                      <Label>Full Name</Label>
                      <Input 
                        value={fullName} 
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Update your name" 
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>Phone</Label>
                      <Input 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Add phone number" 
                      />
                    </div>
                    <Button onClick={handleSaveProfile} disabled={saving} className="w-full">
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </CardContent>
                </Card>

                <div className="space-y-6">
                  {/* Wallet & Credits Card */}
                  <Card className="bg-primary text-primary-foreground overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                      <ShoppingBag className="h-24 w-24" />
                    </div>
                    <CardHeader>
                      <CardTitle className="text-primary-foreground/80 text-sm font-medium uppercase tracking-wider">Available Credits</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-4xl font-black mb-1">₹{profile?.wallet_balance?.toLocaleString('en-IN') || 0}</div>
                      <p className="text-xs text-primary-foreground/70 mb-4">Earned from referrals and returns</p>
                      <Link href="/account/wallet">
                        <Button variant="secondary" size="sm" className="w-full text-xs font-bold uppercase tracking-wide">
                          View History
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>

                  {/* Referral Code Card */}
                  {profile?.referral_code && (
                    <Card className="border-dashed border-2">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold uppercase tracking-wide text-muted-foreground flex items-center justify-between">
                          Your Referral Code
                          <Badge variant="outline" className="text-[10px] font-black uppercase">Share & Earn</Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2 p-1 bg-secondary rounded-lg border">
                          <code className="flex-1 px-3 py-2 font-mono text-xl font-black tracking-widest text-center">
                            {profile.referral_code}
                          </code>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              navigator.clipboard.writeText(profile.referral_code)
                              toast.success('Referral code copied!')
                            }}
                          >
                            <Plus className="h-4 w-4 rotate-45" />
                          </Button>
                        </div>
                        <Link href="/account/referrals" className="block mt-4 text-center text-xs font-bold uppercase text-primary hover:underline">
                          View Rewards Program →
                        </Link>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Orders Tab */}
            <TabsContent value="orders" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Order History</CardTitle>
                  <CardDescription>View past orders and their status.</CardDescription>
                </CardHeader>
                <CardContent>
                  {orders.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                      <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No orders found yet.</p>
                      <Button variant="link" onClick={() => router.push('/products')}>Start Shopping</Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <div key={order.id} className="border rounded-lg p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <div>
                              <span className="font-mono font-bold">{order.order_number}</span>
                              <span className="text-sm text-muted-foreground ml-2">
                                {format(new Date(order.created_at), 'dd MMM yyyy')}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={getStatusColor(order.order_status)}>
                                {order.order_status}
                              </Badge>
                              <span className="font-bold">₹{order.total_amount.toLocaleString('en-IN')}</span>
                            </div>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {order.order_items?.slice(0, 2).map((item, i) => (
                              <span key={i}>
                                {item.product_name} x{item.quantity}
                                {i < Math.min(order.order_items.length - 1, 1) && ', '}
                              </span>
                            ))}
                            {order.order_items?.length > 2 && ` +${order.order_items.length - 2} more`}
                          </div>
                          <div className="mt-3 pt-3 border-t">
                            <Link href={`/track/${order.order_number}`}>
                              <Button variant="outline" size="sm">Track Order</Button>
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Addresses Tab */}
            <TabsContent value="addresses" className="mt-0">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Saved Addresses</CardTitle>
                    <CardDescription>Manage your shipping addresses.</CardDescription>
                  </div>
                  <Button size="sm" onClick={() => openAddressDialog()}>
                    <Plus className="h-4 w-4 mr-1" /> Add
                  </Button>
                </CardHeader>
                <CardContent>
                  {addresses.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                      <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No addresses saved.</p>
                      <Button variant="link" onClick={() => openAddressDialog()}>Add New Address</Button>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {addresses.map((address) => (
                        <div key={address.id} className="border rounded-lg p-4 relative">
                          {address.is_default && (
                            <Badge className="absolute top-2 right-2" variant="secondary">Default</Badge>
                          )}
                          <div className="font-medium">{address.full_name}</div>
                          <div className="text-sm text-muted-foreground mt-1">
                            {address.address_line1}
                            {address.address_line2 && <>, {address.address_line2}</>}
                            <br />
                            {address.city}, {address.state} - {address.pincode}
                            <br />
                            Ph: {address.phone}
                          </div>
                          <div className="flex gap-2 mt-3 pt-3 border-t">
                            <Button variant="ghost" size="sm" onClick={() => openAddressDialog(address)}>
                              <Edit className="h-3.5 w-3.5 mr-1" /> Edit
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-destructive"
                              onClick={() => handleDeleteAddress(address.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Wishlist Tab */}
            <TabsContent value="wishlist" className="mt-0">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>My Wishlist</CardTitle>
                    <CardDescription>Items you've saved for later.</CardDescription>
                  </div>
                  <Link href="/wishlist">
                    <Button variant="outline" size="sm">View All</Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  {wishlist.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                      <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Your wishlist is empty.</p>
                      <Button variant="link" onClick={() => router.push('/products')}>Browse Products</Button>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {wishlist.slice(0, 4).map((item) => (
                        <div key={item.id} className="flex items-center gap-4 border rounded-lg p-3">
                          <div className="w-16 h-16 bg-secondary rounded-lg overflow-hidden flex-shrink-0">
                            {item.product?.images?.[0]?.url && (
                              <Image
                                src={item.product.images[0].url}
                                alt={item.product.name}
                                width={64}
                                height={64}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <Link href={`/products/${item.product?.slug}`} className="font-medium truncate block hover:underline">
                              {item.product?.name}
                            </Link>
                            <div className="text-sm font-bold">₹{item.product?.selling_price.toLocaleString('en-IN')}</div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-destructive flex-shrink-0"
                            onClick={() => handleRemoveFromWishlist(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </div>
      </Tabs>

      {/* Address Dialog */}
      <Dialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingAddress ? 'Edit Address' : 'Add New Address'}</DialogTitle>
            <DialogDescription>Enter your address details below.</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <AddressForm
              key={editingAddress ? editingAddress.id : 'new'}
              defaultValues={editingAddress ? {
                full_name: editingAddress.full_name,
                phone: editingAddress.phone,
                address_line1: editingAddress.address_line1,
                address_line2: editingAddress.address_line2,
                city: editingAddress.city,
                state: editingAddress.state,
                postal_code: editingAddress.pincode,
                is_default: editingAddress.is_default,
              } : undefined}
              onSubmit={handleSaveAddress}
              onCancel={() => setAddressDialogOpen(false)}
              submitLabel={editingAddress ? 'Update Address' : 'Add Address'}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
