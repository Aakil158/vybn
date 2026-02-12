"use server"

import { createClient } from '@/utils/supabase/server'

export interface WalletTransaction {
  id: string
  user_id: string
  type: 'credit' | 'debit'
  amount: number
  description?: string
  reference_type?: string
  reference_id?: string
  created_at: string
}

// ==========================================
// WALLET BALANCE
// ==========================================

export async function getWalletBalance(userId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('users')
    .select('wallet_balance')
    .eq('id', userId)
    .single()
  
  if (error) return 0
  return data?.wallet_balance || 0
}

// ==========================================
// WALLET TRANSACTIONS
// ==========================================

export async function getWalletTransactions(userId: string, options?: {
  type?: 'credit' | 'debit'
  limit?: number
  offset?: number
}) {
  const supabase = await createClient()
  
  let query = supabase
    .from('wallet_transactions')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  
  if (options?.type) {
    query = query.eq('type', options.type)
  }
  
  if (options?.limit) {
    query = query.limit(options.limit)
  }
  
  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 20) - 1)
  }
  
  const { data, error, count } = await query
  
  if (error) {
    console.error('Error fetching transactions:', error)
    return { data: [], count: 0 }
  }
  
  return { data: data as WalletTransaction[], count: count || 0 }
}

// ==========================================
// WALLET OPERATIONS
// ==========================================

export async function creditWallet(
  userId: string,
  amount: number,
  description: string,
  referenceType?: string,
  referenceId?: string
) {
  const supabase = await createClient()
  
  if (amount <= 0) throw new Error('Amount must be positive')
  
  // Get current balance
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('wallet_balance')
    .eq('id', userId)
    .single()
  
  if (userError) throw userError
  
  const newBalance = (user?.wallet_balance || 0) + amount
  
  // Update balance
  const { error: updateError } = await supabase
    .from('users')
    .update({ wallet_balance: newBalance })
    .eq('id', userId)
  
  if (updateError) throw updateError
  
  // Record transaction
  const { error: txError } = await supabase
    .from('wallet_transactions')
    .insert({
      user_id: userId,
      type: 'credit',
      amount,
      description,
      reference_type: referenceType,
      reference_id: referenceId
    })
  
  if (txError) {
    console.error('Failed to record transaction:', txError)
  }
  
  return newBalance
}

export async function debitWallet(
  userId: string,
  amount: number,
  description: string,
  referenceType?: string,
  referenceId?: string
) {
  const supabase = await createClient()
  
  if (amount <= 0) throw new Error('Amount must be positive')
  
  // Get current balance
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('wallet_balance')
    .eq('id', userId)
    .single()
  
  if (userError) throw userError
  
  const currentBalance = user?.wallet_balance || 0
  
  if (currentBalance < amount) {
    throw new Error('Insufficient wallet balance')
  }
  
  const newBalance = currentBalance - amount
  
  // Update balance
  const { error: updateError } = await supabase
    .from('users')
    .update({ wallet_balance: newBalance })
    .eq('id', userId)
  
  if (updateError) throw updateError
  
  // Record transaction
  const { error: txError } = await supabase
    .from('wallet_transactions')
    .insert({
      user_id: userId,
      type: 'debit',
      amount,
      description,
      reference_type: referenceType,
      reference_id: referenceId
    })
  
  if (txError) {
    console.error('Failed to record transaction:', txError)
  }
  
  return newBalance
}

// ==========================================
// CHECKOUT INTEGRATION
// ==========================================

export async function canUseWalletForPayment(userId: string, orderAmount: number) {
  const balance = await getWalletBalance(userId)
  return {
    canPay: balance >= orderAmount,
    balance,
    shortfall: Math.max(0, orderAmount - balance)
  }
}
