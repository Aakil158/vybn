"use server"

import { createClient } from '@/utils/supabase/server'

export type AttributeInputType = 'text' | 'color' | 'radio' | 'checkbox'

export type Attribute = {
  id: string
  name: string
  slug: string
  values: Record<string, string> // Key-value pairs e.g. { "Red": "#ff0000", "Large": "lg" }
  input_type?: AttributeInputType // Type of input control
  display_order?: number
}

export async function getAttributes() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('variant_attributes')
    .select('*')
    .order('name')
  
  if (error) {
      console.error("Error fetching attributes:", error)
      return []
  }
  return data as Attribute[]
}

export async function getAttribute(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('variant_attributes')
    .select('*')
    .eq('id', id)
    .single()
  
  if (error) return null
  return data as Attribute
}

export async function createAttribute(
  name: string, 
  slug: string,
  values: Record<string, string>, 
  input_type: AttributeInputType = 'text',
  display_order?: number
) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('variant_attributes')
    .insert({ name, slug, values, input_type, display_order })
    .select()
    .single()
  
  if (error) throw error
  return data as Attribute
}

export async function updateAttribute(
  id: string, 
  name: string, 
  slug: string,
  values: Record<string, string>, 
  input_type?: AttributeInputType,
  display_order?: number
) {
  const supabase = await createClient()
  
  const updateData: any = { name, slug, values }
  if (input_type) updateData.input_type = input_type
  if (display_order !== undefined) updateData.display_order = display_order
  
  const { data, error } = await supabase
    .from('variant_attributes')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  return data as Attribute
}

export async function deleteAttribute(id: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('variant_attributes')
    .delete()
    .eq('id', id)
  
  if (error) throw error
  return true
}
