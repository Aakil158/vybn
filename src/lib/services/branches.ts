"use server"

import { createClient } from '@/utils/supabase/server'
import { Address } from '@/lib/types/user'

export interface Branch {
  id: string
  branch_name: string
  branch_code: string
  address_id?: string
  contact_person?: string
  phone?: string
  email?: string
  working_hours?: Record<string, unknown>
  number_of_counters?: number
  gst_number?: string
  is_active: boolean
  created_at: string
  updated_at: string
  address?: Address
}

export interface Counter {
  id: string
  branch_id: string
  counter_number: number
  counter_name?: string
  device_id?: string
  assigned_printer?: string
  assigned_cash_drawer?: string
  is_active: boolean
  created_at: string
}

// ==========================================
// BRANCHES
// ==========================================

export async function getBranches() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('branches')
    .select('*, address:addresses(*)')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching branches:', error)
    return []
  }
  return data as Branch[]
}

export async function getBranchById(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('branches')
    .select(`
      *,
      counters(*),
      address:addresses(*)
    `)
    .eq('id', id)
    .single()

  if (error) return null
  return data
}

export async function createBranch(branchData: Partial<Branch>) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('branches')
    .insert(branchData)
    .select()
    .single()

  if (error) throw error
  return data as Branch
}

export async function updateBranch(id: string, branchData: Partial<Branch>) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('branches')
    .update(branchData)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Branch
}

export async function deleteBranch(id: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('branches')
    .delete()
    .eq('id', id)

  if (error) throw error
  return true
}

// ==========================================
// COUNTERS
// ==========================================

export async function getCountersByBranch(branchId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('counters')
    .select('*')
    .eq('branch_id', branchId)
    .order('counter_number')

  if (error) return []
  return data as Counter[]
}

export async function createCounter(counterData: Partial<Counter>) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('counters')
    .insert(counterData)
    .select()
    .single()

  if (error) throw error
  return data as Counter
}

export async function deleteCounter(id: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('counters')
    .delete()
    .eq('id', id)

  if (error) throw error
  return true
}
