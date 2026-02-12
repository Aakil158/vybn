"use server"

import { createClient } from '@/utils/supabase/server'

export interface Referral {
  id: string
  referrer_id: string
  referred_id: string
  referral_code: string
  status: 'pending' | 'completed' | 'expired'
  referrer_reward?: number
  referred_reward?: number
  completed_at?: string
  created_at: string
  referred_user?: {
    full_name: string
    email: string
    created_at: string
  }
}

// ==========================================
// REFERRAL CODE VALIDATION
// ==========================================

export async function validateReferralCode(code: string, userId?: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('users')
    .select('id, full_name, referral_code')
    .eq('referral_code', code.toUpperCase())
    .single()
  
  if (error || !data) {
    return { valid: false, message: 'Invalid referral code' }
  }
  
  // Don't allow self-referral
  if (userId && data.id === userId) {
    return { valid: false, message: 'Cannot use your own referral code' }
  }
  
  return { valid: true, referrerId: data.id, referrerName: data.full_name }
}

// ==========================================
// APPLY REFERRAL
// ==========================================

export async function applyReferralCode(code: string, newUserId: string) {
  const supabase = await createClient()
  
  // Validate code
  const validation = await validateReferralCode(code, newUserId)
  if (!validation.valid) {
    throw new Error(validation.message)
  }
  
  // Check if user already has a referrer
  const { data: user } = await supabase
    .from('users')
    .select('referred_by')
    .eq('id', newUserId)
    .single()
  
  if (user?.referred_by) {
    throw new Error('You have already applied a referral code')
  }
  
  // Update user's referred_by
  const { error: updateError } = await supabase
    .from('users')
    .update({ referred_by: validation.referrerId })
    .eq('id', newUserId)
  
  if (updateError) throw updateError
  
  // Create referral record
  const { error: referralError } = await supabase
    .from('referrals')
    .insert({
      referrer_id: validation.referrerId,
      referred_id: newUserId,
      referral_code: code.toUpperCase(),
      status: 'pending'
    })
  
  if (referralError) {
    console.error('Failed to create referral record:', referralError)
  }
  
  return { success: true, referrerName: validation.referrerName }
}

// ==========================================
// COMPLETE REFERRAL (on first order)
// ==========================================

export async function completeReferral(
  referredUserId: string,
  orderId?: string
) {
  const referrerReward = 100
  const referredReward = 50
  const supabase = await createClient()
  
  // Get user's referrer
  const { data: user } = await supabase
    .from('users')
    .select('referred_by')
    .eq('id', referredUserId)
    .single()
  
  if (!user?.referred_by) return false
  
  // Check if referral already completed
  const { data: existing } = await supabase
    .from('referrals')
    .select('id, status')
    .eq('referred_id', referredUserId)
    .eq('status', 'completed')
    .single()
  
  if (existing) return false // Already completed
  
  // Update referral status
  await supabase
    .from('referrals')
    .update({
      status: 'completed',
      referrer_reward: referrerReward,
      referred_reward: referredReward,
      first_order_id: orderId,
      completed_at: new Date().toISOString()
    })
    .eq('referred_id', referredUserId)
    .eq('status', 'pending')
  
  // Credit referrer's wallet
  const { data: referrer } = await supabase
    .from('users')
    .select('wallet_balance')
    .eq('id', user.referred_by)
    .single()
  
  if (referrer) {
    await supabase
      .from('users')
      .update({ wallet_balance: (referrer.wallet_balance || 0) + referrerReward })
      .eq('id', user.referred_by)
    
    await supabase.from('wallet_transactions').insert({
      user_id: user.referred_by,
      type: 'credit',
      amount: referrerReward,
      description: 'Referral reward - friend made first purchase'
    })
    
    // Notify referrer
    await supabase.from('notifications').insert({
      user_id: user.referred_by,
      title: 'Referral Reward!',
      message: `You earned ₹${referrerReward} because your referral made their first purchase!`,
      notification_type: 'referral_reward'
    })
  }
  
  // Credit referred user's wallet
  const { data: referred } = await supabase
    .from('users')
    .select('wallet_balance')
    .eq('id', referredUserId)
    .single()
  
  if (referred) {
    await supabase
      .from('users')
      .update({ wallet_balance: (referred.wallet_balance || 0) + referredReward })
      .eq('id', referredUserId)
    
    await supabase.from('wallet_transactions').insert({
      user_id: referredUserId,
      type: 'credit',
      amount: referredReward,
      description: 'Welcome reward - referral bonus'
    })
  }
  
  return true
}

// ==========================================
// REFERRAL STATS
// ==========================================

export async function getReferralStats(userId: string) {
  const supabase = await createClient()
  
  // Get user's referral code
  const { data: user } = await supabase
    .from('users')
    .select('referral_code')
    .eq('id', userId)
    .single()
  
  // Get referrals - use a simpler query without the problematic join
  const { data: referralsData } = await supabase
    .from('referrals')
    .select('id, status, referrer_reward, created_at, completed_at, referred_id')
    .eq('referrer_id', userId)
    .order('created_at', { ascending: false })
  
  // Get referred user details separately
  const referrals = await Promise.all(
    (referralsData || []).map(async (ref) => {
      const { data: refUser } = await supabase
        .from('users')
        .select('full_name, email, created_at')
        .eq('id', ref.referred_id)
        .single()
      
      return {
        ...ref,
        referred_user: refUser || undefined
      }
    })
  )
  
  const completed = referrals?.filter(r => r.status === 'completed') || []
  const pending = referrals?.filter(r => r.status === 'pending') || []
  const totalEarned = completed.reduce((sum, r) => sum + (r.referrer_reward || 0), 0)
  
  return {
    referralCode: user?.referral_code,
    totalReferrals: referrals?.length || 0,
    completedReferrals: completed.length,
    pendingReferrals: pending.length,
    totalEarned,
    referrals: referrals as unknown as Referral[]
  }
}

