"use server"

import { createClient } from '@/utils/supabase/server'
import { Address } from '@/lib/types/user'
import { revalidatePath } from 'next/cache'

export async function getAddresses(userId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching addresses:', error)
    return []
  }

  return data as Address[]
}

export async function addAddress(formData: FormData) {
  const supabase = await createClient()
  
  const rawData = {
    full_name: formData.get('full_name'),
    address_line1: formData.get('address_line1'),
    address_line2: formData.get('address_line2'),
    city: formData.get('city'),
    state: formData.get('state'),
    pincode: formData.get('postal_code'),
    country: formData.get('country') || 'India',
    phone: formData.get('phone'),
    is_default: formData.get('is_default') === 'on'
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  // If setting default, unset others first (handled by DB trigger or logic here)
  if (rawData.is_default) {
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', user.id)
  }

  const { error } = await supabase
    .from('addresses')
    .insert({
      ...rawData,
      user_id: user.id
    })

  if (error) {
    console.error('Error adding address:', error)
    throw new Error('Failed to add address')
  }

  revalidatePath('/checkout')
}
