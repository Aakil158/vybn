'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getSettings() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('settings')
    .select('key, value')

  if (error) {
    console.error('Error fetching settings:', error)
    return {}
  }

  return data.reduce((acc, { key, value }) => {
    acc[key] = value
    return acc
  }, {} as Record<string, any>)
}

export async function updateSettings(data: Record<string, any>) {
  const supabase = await createClient()
  
  const updates = Object.entries(data).map(([key, value]) => ({
    key,
    value: JSON.stringify(value) as any, // Supabase jsonb expects serialized or properly typed json
    updated_at: new Date().toISOString()
  }))

  // Handle jsonb properly - if it's already an object/array, stringify it for the RPC or insert
  // Actually, Supabase JS client handles objects for jsonb. 
  // But settings table value is jsonb.
  
  const promises = Object.entries(data).map(([key, value]) => 
    supabase
      .from('settings')
      .upsert({ 
        key, 
        value, 
        updated_at: new Date().toISOString() 
      })
  )

  const results = await Promise.all(promises)
  const errors = results.filter(r => r.error)

  if (errors.length > 0) {
    console.error('Errors updating settings:', errors)
    return { success: false, errors }
  }

  revalidatePath('/admin/settings')
  return { success: true }
}
