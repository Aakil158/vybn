"use server"

import { createClient, createAdminClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

const SESSION_COOKIE_NAME = 'cart_session_id'

export async function getCartSessionId() {
  const cookieStore = await cookies()
  return cookieStore.get(SESSION_COOKIE_NAME)?.value
}

export async function ensureCartSessionId() {
  const cookieStore = await cookies()
  let sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value
  
  if (!sessionId) {
    sessionId = crypto.randomUUID()
    cookieStore.set(SESSION_COOKIE_NAME, sessionId, { 
        httpOnly: true, 
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/'
    })
  }
  
  return sessionId
}

export type CartItem = {
    id: string
    product_id: string
    variant_id?: string | null
    quantity: number
    product: {
        id: string
        name: string
        slug: string
        selling_price: number
        images: { url: string }[]
    }
    variant?: {
        id: string
        price_adjustment: number
        selling_price?: number
        variant_attributes: any
    }
}

export async function getCart() {
    // DB operations use Admin Client to bypass RLS for guest sessions
    const supabaseAdmin = await createAdminClient()
    const supabaseAuth = await createClient()

    const { data: { user } } = await supabaseAuth.auth.getUser()
    const sessionId = await getCartSessionId()

    // If no user and no session, cart is empty
    if (!user && !sessionId) {
        return []
    }

    let query = supabaseAdmin
        .from('cart')
        .select(`
            id,
            product_id,
            variant_id,
            quantity,
            product:products!inner(
                id, name, slug, selling_price,
                images:product_media(url)
            ),
            variant:product_variants(
                id, price_adjustment, selling_price, variant_attributes
            )
        `)
        .order('created_at', { ascending: false })

    if (user) {
        query = query.eq('user_id', user.id)
    } else {
        query = query.eq('session_id', sessionId!).is('user_id', null)
    }

    const { data, error } = await query

    if (error) {
        console.error('Error fetching cart:', error)
        return []
    }

    // Transform images and cast types
    const cartItems = data.map((item: any) => ({
        ...item,
        product: {
            ...item.product,
            images: item.product.images || []
        }
    })) as CartItem[]

    return cartItems
}

export async function addToCart(productId: string, variantId: string | null, quantity: number) {
    const supabaseAdmin = await createAdminClient()
    const supabaseAuth = await createClient()
    
    const { data: { user } } = await supabaseAuth.auth.getUser()
    
    // For add to cart, we must ensure a session ID exists if guest
    const sessionId = user ? undefined : await ensureCartSessionId()

    // check if item exists
    let checkQuery = supabaseAdmin.from('cart').select('id, quantity')
        .eq('product_id', productId)
    
    if (variantId) {
        checkQuery = checkQuery.eq('variant_id', variantId)
    } else {
        checkQuery = checkQuery.is('variant_id', null)
    }

    if (user) {
        checkQuery = checkQuery.eq('user_id', user.id)
    } else {
        checkQuery = checkQuery.eq('session_id', sessionId).is('user_id', null)
    }

    const { data: existing } = await checkQuery.maybeSingle()

    if (existing) {
        // Update quantity
        const { error } = await supabaseAdmin
            .from('cart')
            .update({ quantity: existing.quantity + quantity })
            .eq('id', existing.id)
        
        if (error) throw error
    } else {
        // Insert new
        const { error } = await supabaseAdmin
            .from('cart')
            .insert({
                user_id: user?.id || null,
                session_id: user ? null : sessionId, // If User, we don't strictly need session_id, but keeping it null for clarity
                product_id: productId,
                variant_id: variantId,
                quantity
            })
        
        if (error) throw error
    }

    return { success: true }
}

export async function updateCartItem(productId: string, variantId: string | null, quantity: number) {
    const supabaseAdmin = await createAdminClient()
    const supabaseAuth = await createClient()
    
    const { data: { user } } = await supabaseAuth.auth.getUser()
    const sessionId = user ? undefined : await ensureCartSessionId()
    
    if (quantity <= 0) {
        return removeCartItem(productId, variantId)
    }

    let query = supabaseAdmin.from('cart').update({ quantity })
        .eq('product_id', productId)

    if (variantId) {
        query = query.eq('variant_id', variantId)
    } else {
        query = query.is('variant_id', null)
    }

    if (user) {
        query = query.eq('user_id', user.id)
    } else {
        query = query.eq('session_id', sessionId).is('user_id', null)
    }

    const { error } = await query

    if (error) throw error
    return { success: true }
}

export async function removeCartItem(productId: string, variantId: string | null) {
    const supabaseAdmin = await createAdminClient()
    const supabaseAuth = await createClient()
    
    const { data: { user } } = await supabaseAuth.auth.getUser()
    const sessionId = await getCartSessionId() // Read-only is fine for delete search? No, need ensure if we want to be safe, but get is fine for finding.
    // Actually, for delete, we need to match the user or session.
    
    let query = supabaseAdmin.from('cart').delete()
        .eq('product_id', productId)

    if (variantId) {
        query = query.eq('variant_id', variantId)
    } else {
        query = query.is('variant_id', null)
    }

    if (user) {
        query = query.eq('user_id', user.id)
    } else {
        // If no user, we must have a session ID to delete guest items
        if (!sessionId) return { success: false, error: 'No session' }
        query = query.eq('session_id', sessionId).is('user_id', null)
    }

    const { error } = await query
    if (error) throw error
    return { success: true }
}

export async function mergeGuestCart(userId: string) {
    const supabaseAdmin = await createAdminClient()
    const sessionId = await getCartSessionId()

    if (!sessionId) return // No guest session to merge

    // Get guest items
    const { data: guestItems } = await supabaseAdmin
        .from('cart')
        .select('*')
        .eq('session_id', sessionId)
        .is('user_id', null)

    if (!guestItems || guestItems.length === 0) return

    // Get user items to check for duplicates
    const { data: userItems } = await supabaseAdmin
        .from('cart')
        .select('*')
        .eq('user_id', userId)

    for (const guestItem of guestItems) {
        const existingUserItem = userItems?.find(ui => 
            ui.product_id === guestItem.product_id && 
            ui.variant_id === guestItem.variant_id
        )

        if (existingUserItem) {
            // Update quantity of existing user item
            await supabaseAdmin.from('cart')
                .update({ quantity: existingUserItem.quantity + guestItem.quantity })
                .eq('id', existingUserItem.id)
            
            // Delete guest item
            await supabaseAdmin.from('cart').delete().eq('id', guestItem.id)
        } else {
            // Reassign guest item to user
            await supabaseAdmin.from('cart')
                .update({ 
                    user_id: userId, 
                    session_id: null // Clear session id as it belongs to user now
                })
                .eq('id', guestItem.id)
        }
    }

    // Optional: Clear session cookie? Maybe keep it for tracking or other non-logged in features.
    // For now, we leave the cookie but the cart items are moved.
}
