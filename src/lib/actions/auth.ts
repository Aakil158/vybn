"use server"

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { headers } from 'next/headers'
import { appendFile } from 'fs/promises'
import { join } from 'path'

async function log(message: string) {
  const timestamp = new Date().toISOString()
  try {
    await appendFile(join(process.cwd(), 'auth-debug.log'), `[${timestamp}] ${message}\n`)
  } catch (e) {
    console.error('Logging failed', e)
  }
}

export async function login(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const redirectTo = formData.get('redirectTo') as string || '/'

  await log(`Login attempt for ${email}, redirecting to ${redirectTo}`)

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    await log(`Login failed for ${email}: ${error.message}`)
    return { error: error.message }
  }

  await log(`Login successful for ${email}, user id: ${data.user?.id}`)

  // Merge Guest Cart
  if (data.user) {
    try {
        const { mergeGuestCart } = await import('@/lib/services/cart')
        await mergeGuestCart(data.user.id)
    } catch (e) {
        console.error('Failed to merge guest cart:', e)
    }
  }

  revalidatePath('/', 'layout')
  await log(`Redirecting to ${redirectTo}`)
  redirect(redirectTo)
}

export async function signup(formData: FormData) {
  const origin = (await headers()).get('origin')
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const name = formData.get('name') as string
  const phone = formData.get('phone') as string
  const referralCode = formData.get('referralCode') as string
  const redirectTo = formData.get('redirectTo') as string || '/'

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
      data: {
        full_name: name,
        phone_number: phone, 
        referral_code_applied: referralCode || null
      },
    },
  })

  if (error) {
    return { error: error.message }
  }

  // If user is created (e.g. no email confirm or already exists), we could apply referral here.
  // But usually it's better to do it in the handle_new_user trigger or after confirmation.
  // However, for immediate application if confirmed:
  if (data.user && referralCode) {
    try {
      const { applyReferralCode } = await import('@/lib/services/referrals')
      await applyReferralCode(referralCode, data.user.id)
    } catch (err) {
      console.error('Failed to apply referral code during signup:', err)
      // We don't block signup if referral fails
    }
  }

  // Merge Guest Cart (if session exists)
  if (data.user) {
      try {
          const { mergeGuestCart } = await import('@/lib/services/cart')
          await mergeGuestCart(data.user.id)
      } catch (e) {
          console.error('Failed to merge guest cart during signup:', e)
      }
  }

  return { success: true, message: 'Check your email to confirm your account.' }
}

export async function signInWithGoogle(formData: FormData) {
  const origin = (await headers()).get('origin')
  const supabase = await createClient()
  const redirectTo = formData?.get('redirectTo') as string || '/'
  
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
    },
  })

  if (error) {
    console.error(error)
    redirect('/error')
  }

  if (data.url) {
    redirect(data.url)
  }
}
