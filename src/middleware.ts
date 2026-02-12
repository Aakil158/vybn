import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/utils/supabase/proxy'

export async function middleware(request: NextRequest) {
    const url = request.nextUrl
    const hostname = url.hostname

    // 1. WWW Redirect (SEO best practice)
    if (hostname.startsWith('www.')) {
        // Remove 'www.' from hostname
        const newHostname = hostname.replace('www.', '')

        // Construct new URL
        const newUrl = new URL(url.toString())
        newUrl.hostname = newHostname
        newUrl.port = url.port // Preserve port if any (e.g. localhost:3000)
        newUrl.protocol = url.protocol

        return NextResponse.redirect(newUrl, 301)
    }

    // 2. Supabase Session Update & Auth Protection
    // This handles session refreshing and protected route redirects
    return await updateSession(request)
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico, sitemap.xml, robots.txt (metadata files)
         */
        '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
    ],
}
