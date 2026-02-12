"use server"

import { createClient } from '@/utils/supabase/server'

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  parent_id?: string
  image_url?: string
  icon?: string
  display_order: number
  is_active: boolean
  seo_title?: string
  seo_description?: string
  created_at: string
  updated_at: string
  parent?: Category
  children?: Category[]
}

export interface Brand {
  id: string
  name: string
  slug: string
  logo_url?: string
  description?: string
  is_active: boolean
  created_at: string
}

// ==========================================
// CATEGORIES
// ==========================================

export async function getCategories(includeInactive = false) {
  const supabase = await createClient()
  let query = supabase
    .from('categories')
    .select('*')
    .order('display_order')
    .order('name')
  
  if (!includeInactive) {
    query = query.eq('is_active', true)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching categories:', error)
    return []
  }
  return data as Category[]
}

export async function getCategoriesWithChildren() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .select(`
      *,
      children:categories!parent_id(*)
    `)
    .is('parent_id', null)
    .order('display_order')
    .order('name')
  
  if (error) {
    console.error('Error fetching categories:', error)
    return []
  }
  return data
}

export async function getCategoryById(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('id', id)
    .single()
  
  if (error) return null
  return data as Category
}

export async function createCategory(categoryData: Partial<Category>) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .insert(categoryData)
    .select()
    .single()
  
  if (error) throw error
  return data as Category
}

export async function updateCategory(id: string, categoryData: Partial<Category>) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('categories')
    .update(categoryData)
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  return data as Category
}

export async function deleteCategory(id: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)
  
  if (error) throw error
  return true
}

// ==========================================
// BRANDS
// ==========================================

export async function getBrands(includeInactive = false) {
  const supabase = await createClient()
  let query = supabase
    .from('brands')
    .select('*')
    .order('name')
  
  if (!includeInactive) {
    query = query.eq('is_active', true)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching brands:', error)
    return []
  }
  return data as Brand[]
}

export async function getBrandById(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('brands')
    .select('*')
    .eq('id', id)
    .single()
  
  if (error) return null
  return data as Brand
}

export async function createBrand(brandData: Partial<Brand>) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('brands')
    .insert(brandData)
    .select()
    .single()
  
  if (error) throw error
  return data as Brand
}

export async function updateBrand(id: string, brandData: Partial<Brand>) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('brands')
    .update(brandData)
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  return data as Brand
}

export async function deleteBrand(id: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('brands')
    .delete()
    .eq('id', id)
  
  if (error) throw error
  return true
}
