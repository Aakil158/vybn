"use server"

import { createClient } from '@/utils/supabase/server'

export type HomeSection = {
  id: string
  section_type: 'hero' | 'content' | 'category_showcase' | 'featured_products'
  image_url: string
  mobile_image_url?: string
  video_url?: string
  mobile_video_url?: string
  title?: string
  subtitle?: string
  cta_text?: string
  cta_link?: string
  alignment: 'left' | 'center' | 'right'
  aspect_ratio: 'landscape' | 'portrait'
  position: number
  active: boolean
  content_data?: any
  created_at: string
  updated_at: string
}

export type HomeSectionInput = Omit<HomeSection, 'id' | 'created_at' | 'updated_at'>

export async function getHomeSections() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('home_sections')
    .select('*')
    .order('position', { ascending: true })

  if (error) {
    console.error('Error fetching home sections:', error)
    return []
  }

  return data as HomeSection[]
}

export async function createHomeSection(data: Partial<HomeSectionInput>) {
  const supabase = await createClient()

  // Get max position to append
  const { data: maxPosData } = await supabase
    .from('home_sections')
    .select('position')
    .order('position', { ascending: false })
    .limit(1)
    .single()
    
  const position = (maxPosData?.position ?? 0) + 1

  const { data: newSection, error } = await supabase
    .from('home_sections')
    .insert([{ ...data, position }])
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return newSection as HomeSection
}

export async function updateHomeSection(id: string, data: Partial<HomeSectionInput>) {
  const supabase = await createClient()

  const { data: updatedSection, error } = await supabase
    .from('home_sections')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return updatedSection as HomeSection
}

export async function deleteHomeSection(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('home_sections')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }
}

export async function reorderHomeSections(items: { id: string; position: number }[]) {
  const supabase = await createClient()

  const { error } = await supabase.rpc('update_home_sections_order', {
     payload: items 
  })
  
  // Method 2: Loop updates (easier if RPC doesn't exist)
  // Ideally we use RPC, but let's stick to simple loop for now if RPC is invalid.
  // Actually, let's just use a Promise.all for now.
  
  if (error) {
      // Fallback to manual update
      const promises = items.map(item => 
          supabase.from('home_sections').update({ position: item.position }).eq('id', item.id)
      )
      await Promise.all(promises)
  }
}
