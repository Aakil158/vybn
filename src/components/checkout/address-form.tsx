"use client"

import { addAddress } from '@/lib/services/addresses'
import { AddressForm as AddressFormWidget, AddressFormValues } from '@/components/common/address-form'

interface AddressFormProps {
  onSuccess: () => void
  onCancel: () => void
}

export function AddressForm({ onSuccess, onCancel }: AddressFormProps) {
  async function handleSubmit(data: AddressFormValues) {
    try {
      // Create FormData from data object to match existing service signature
      const formData = new FormData()
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString())
        }
      })
      
      await addAddress(formData)
      onSuccess()
    } catch (error) {
      alert('Failed to save address')
    }
  }

  return (
    <AddressFormWidget 
      onSubmit={handleSubmit}
      onCancel={onCancel}
    />
  )
}
