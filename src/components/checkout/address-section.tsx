"use client"

import { useEffect, useState } from 'react'
import { Address } from '@/lib/types/user'
import { getAddresses } from '@/lib/services/addresses'
import { Button } from '@/components/ui/button'
import { Plus, MapPin, CheckCircle2 } from 'lucide-react'
import { AddressForm } from './address-form'
import { cn } from '@/lib/utils'
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

interface AddressSectionProps {
  userId: string
  onSelect?: (addressId: string, address: Address) => void
}

export function AddressSection({ userId, onSelect }: AddressSectionProps) {
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedAddressId, setSelectedAddressId] = useState<string>('')

  const fetchAddresses = async () => {
    setLoading(true)
    const data = await getAddresses(userId)
    setAddresses(data)
    
    // Auto-select default or first address
    if (data.length > 0 && !selectedAddressId) {
      const defaultAddr = data.find(a => a.is_default) || data[0]
      setSelectedAddressId(defaultAddr.id)
      onSelect?.(defaultAddr.id, defaultAddr)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchAddresses()
  }, [userId])

  const handleAddressAdded = () => {
    setShowForm(false)
    fetchAddresses()
  }

  if (loading) return <div className="text-sm text-muted-foreground animate-pulse">Loading addresses...</div>

  return (
    <div className="space-y-6">
      {!showForm && addresses.length > 0 && (
         <RadioGroup value={selectedAddressId} onValueChange={setSelectedAddressId} className="space-y-4">
          {addresses.map((addr) => (
             <div 
              key={addr.id} 
              className={cn(
                "relative flex items-start space-x-3 space-y-0 border rounded-md p-4 transition-all cursor-pointer",
                selectedAddressId === addr.id ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary/50"
              )}
              onClick={() => {
                setSelectedAddressId(addr.id)
                onSelect?.(addr.id, addr)
              }}
            >
               <RadioGroupItem value={addr.id} id={addr.id} className="mt-1" />
               <div className="flex-1 space-y-1">
                 <div className="flex items-center justify-between">
                   <Label htmlFor={addr.id} className="font-bold cursor-pointer">{addr.full_name}</Label>
                   {addr.is_default && <span className="text-[10px] bg-secondary px-2 py-0.5 rounded-full font-medium">Default</span>}
                 </div>
                 <div className="text-sm text-muted-foreground leading-relaxed">
                   <p>{addr.address_line1}</p>
                   {addr.address_line2 && <p>{addr.address_line2}</p>}
                   <p>{addr.city}, {addr.state} - {addr.pincode}</p>
                   {/* <p>{addr.country}</p> */}
                   <p className="mt-1 font-medium text-foreground">Phone: {addr.phone}</p>
                 </div>
               </div>
               {selectedAddressId === addr.id && (
                 <CheckCircle2 className="absolute top-4 right-4 h-5 w-5 text-primary" />
               )}
            </div>
          ))}
         </RadioGroup>
      )}

      {showForm ? (
        <AddressForm onSuccess={handleAddressAdded} onCancel={() => setShowForm(false)} />
      ) : (
        <Button 
          variant="outline" 
          className="w-full h-12 border-dashed border-2 hover:border-primary hover:text-primary transition-colors"
          onClick={() => setShowForm(true)}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add New Address
        </Button>
      )}

      {!showForm && addresses.length === 0 && (
        <div className="text-center py-8 text-muted-foreground bg-secondary/20 rounded-md">
          <MapPin className="mx-auto h-10 w-10 opacity-20 mb-3" />
          <p>No addresses found. Please add a shipping address.</p>
        </div>
      )}
    </div>
  )
}
