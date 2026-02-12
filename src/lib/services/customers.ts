"use server"

import { createClient } from '@/utils/supabase/server'
import { User } from '@/lib/types/user'

export async function getCustomers(options?: {
  search?: string
  page?: number
  limit?: number
}) {
  const supabase = await createClient()
  const page = options?.page || 1
  const limit = options?.limit || 20
  const from = (page - 1) * limit
  const to = from + limit - 1

  let query = supabase
    .from('users')
    .select('*, orders:orders(count)', { count: 'exact' })
    // .eq('role', 'customer') // Show all users
    .order('created_at', { ascending: false })

  if (options?.search) {
    query = query.or(`full_name.ilike.%${options.search}%,email.ilike.%${options.search}%,phone.ilike.%${options.search}%`)
  }

  const { data, error, count } = await query.range(from, to)

  if (error) {
    console.error('Error fetching customers:', error)
    return { data: [], count: 0 }
  }

  return { data: data as User[], count: count || 0 }
}

export async function getCustomerById(id: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single()

  if (error) return null
  return data as User
}

export async function getCustomerOrders(userId: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
    
    if (error) return []
    return data
}

export async function getCustomerAddresses(userId: string) {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', userId)
    
    if (error) return []
    return data
}

export async function createCustomer(data: Partial<User> & { password?: string }) {
  const supabase = await createClient()
  const { createAdminClient } = await import('@/utils/supabase/admin')
  
  // Basic validation
  if (!data.full_name || !data.email) {
    throw new Error("Full name and email are required")
  }

  // 1. Create Auth User using Admin Client (if enabled)
  let authUserId = null
  
  try {
      const supabaseAdmin = await createAdminClient()
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
          email: data.email,
          password: data.password || undefined,
          email_confirm: true,
          user_metadata: {
              full_name: data.full_name
          }
      })

      if (authError) throw authError
      authUserId = authUser.user.id
  } catch (error) {
      console.warn("Could not create Auth user, falling back to DB insert only:", error)
      // We continue to insert into public.users even if Auth creation fails 
      // (though ideally they should sync). 
      // If we don't have SERVICE_ROLE_KEY, this part fails silently-ish or we catch it.
  }

  // 2. Insert into public.users
  // If we have an authUserId, use it. Otherwise, Supabase might generate one or we need one.
  // Actually, public.users usually references auth.users. 
  // If we created an auth user, we MUST use that ID.
  
  const userData = {
      ...data,
      id: authUserId || undefined, // If undefined, let DB generate or fail if it requires auth.uid
      role: 'customer',
      updated_at: new Date().toISOString(),
  }
  
  // Remove password from public data
  delete (userData as any).password

  const { data: newCustomer, error } = await supabase
    .from('users')
    .insert([userData])
    .select()
    .single()

  if (error) {
    console.error('Error creating customer:', error)
    // If auth user was created but DB insert failed, we might want to clean up.
    // For now, just throw.
    throw new Error(error.message)
  }

  // 3. Send Welcome Email
  if (data.email) {
      const { sendWelcomeEmail } = await import('@/lib/services/email')
      await sendWelcomeEmail(data.email, {
          name: data.full_name,
          email: data.email,
          password: data.password,
          loginUrl: `${process.env.NEXT_PUBLIC_APP_URL}/login`
      })
  }

  return newCustomer as User
}

export async function updateCustomer(id: string, data: Partial<User>) {
  const supabase = await createClient()

  const { data: updatedCustomer, error } = await supabase
    .from('users')
    .update({
      ...data,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating customer:', error)
    throw new Error(error.message)
  }

  return updatedCustomer as User
}
