import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value)
          }
          supabaseResponse = NextResponse.next({
            request,
          })
          for (const { name, value, options } of cookiesToSet) {
            supabaseResponse.cookies.set(name, value, options)
          }
        },
      },
    }
  )

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // protected routes pattern
  const isProtectedRoute =
    request.nextUrl.pathname.startsWith('/admin') ||
    request.nextUrl.pathname.startsWith('/pos') ||
    request.nextUrl.pathname.startsWith('/account') ||
    request.nextUrl.pathname.startsWith('/blogger') ||
    request.nextUrl.pathname.startsWith('/checkout')

  const isAuthRoute = request.nextUrl.pathname.startsWith('/login')

  if (isAuthRoute && user) {
    // If user is logged in, redirect to home or account
    return NextResponse.redirect(new URL('/', request.url))
  }

  if (isProtectedRoute && !user) {
    // If user is not logged in, redirect to login with return url
    const redirectUrl = new URL('/login', request.url)
    redirectUrl.searchParams.set('redirect', request.nextUrl.pathname)
    return NextResponse.redirect(redirectUrl)
  }

  if (user) {
    // Check for role-based access
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    const userRole = (profile?.role || 'customer').toLowerCase()

    // Admin & Staff Routes Protection
    if (request.nextUrl.pathname.startsWith('/admin')) {
      // 1. Admin has total access
      if (userRole === 'admin') return supabaseResponse

      // 2. Staff roles (blogger, seller) have limited access to specific /admin subroutes
      const staffAccess: Record<string, string[]> = {
        blogger: ['/admin/media', '/admin/dashboard'],
        seller: ['/admin/products', '/admin/orders', '/admin/inventory', '/admin/attributes', '/admin/pos', '/admin/dashboard']
      }

      const allowedPaths = staffAccess[userRole] || []
      const isAllowed = allowedPaths.some(path => request.nextUrl.pathname.startsWith(path))

      if (!isAllowed) {
        return NextResponse.redirect(new URL('/', request.url))
      }
    }

    // POS routes (extra protection if needed outside /admin)
    if (request.nextUrl.pathname.startsWith('/pos') && !['admin', 'seller'].includes(userRole)) {
      return NextResponse.redirect(new URL('/', request.url))
    }

    if (request.nextUrl.pathname.startsWith('/blogger') && !['admin', 'blogger'].includes(userRole)) {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return supabaseResponse
}
