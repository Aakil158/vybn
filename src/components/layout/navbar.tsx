"use client"

import Link from 'next/link'
import { Search, User as UserIcon, LogIn, Heart, Menu } from 'lucide-react'
import { CartSheet } from '@/components/cart/cart-sheet'
import { Button } from '@/components/ui/button'
import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { User as SupabaseUser } from '@supabase/supabase-js'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useRouter, usePathname } from 'next/navigation'
import { MegaMenu } from './mega-menu'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import Image from 'next/image'

export function Navbar() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const supabase = createClient()
  const [megaMenuOpen, setMegaMenuOpen] = useState(false)
  const pathname = usePathname()
  const isHomePage = pathname === '/'

  useEffect(() => {
    setIsMounted(true)
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)

    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user || null)
    }
    checkUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      subscription.unsubscribe()
    }
  }, [])



  // Logo Component logic
  const Logo = () => (
    <Link href="/" className="relative lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 z-50 transition-all duration-300">
      <div className={`transition-all duration-500 ${scrolled ? 'w-24 md:w-32 lg:w-48' : 'w-24 md:w-40'}`}>
        {!scrolled && isTransparent ? (
          // Top Home: White Logo (or inverted filter if image is black)
          <div className="relative w-24 md:w-32 lg:w-40 h-8 md:h-12 lg:h-16 flex items-center justify-center">
            <Image
              src="/website-logo-BG-LESS.png"
              alt="VYBN"
              fill
              className="object-contain brightness-0 invert"
            />
          </div>
        ) : !scrolled ? (
          // Top Other Pages: Standard Logo
          <div className="relative w-24 md:w-32 lg:w-40 h-8 md:h-12 lg:h-16 flex items-center justify-center">
            <Image src="/website-logo-BG-LESS.png" alt="VYBN" fill className="object-contain" />
          </div>
        ) : (
          // Scrolled: Video Logo (Standard) - Inverted on Homepage because background is dark
          <div className={`relative w-24 md:w-32 lg:w-48 lg:p-5 h-10 md:h-16 lg:h-24 flex items-center justify-center ${isTransparent ? 'brightness-0 invert' : ''}`}>
            <video
              autoPlay
              muted
              playsInline
              className="w-full h-full object-contain pointer-events-none"
            >
              <source src="/vybn-full-logo.mov" type="video/quicktime" />
              <source src="/vybn-full-logo.webm" type="video/webm" />
              {/* Fallback */}
              <Image src="/website-logo-BG-LESS.png" alt="VYBN" fill className="object-contain" />
            </video>
          </div>
        )}
      </div>
    </Link>
  )

  // Navbar Styling Logic
  // Navbar Styling Logic
  // We want the text to REMAIN white on the homepage even when scrolled, because we are using a dark glass effect.
  // When NOT on homepage, it behaves normally (white background, black text).
  const isTransparent = isHomePage && !isMobileMenuOpen && !megaMenuOpen

  // Home Page: Always transparent, no blur, white text.
  // Other Pages: Sticky, blurred, shadow, standard colors.
  const navBackgroundClass = isTransparent
    ? 'fixed bg-transparent border-transparent text-white'
    : (scrolled
      ? 'fixed bg-white shadow-sm border-b text-foreground'
      : 'fixed bg-white border-b text-foreground'
    )

  return (
    <header className={`top-0 z-50 w-full transition-all duration-300 ease-in-out ${navBackgroundClass}`}>
      <div className={`w-full px-4 md:px-8 h-14 flex items-center justify-between relative ${isTransparent ? 'text-white' : ''}`}>

        {/* Left: Mega Menu (Desktop) */}
        <div className="hidden lg:block">
          <MegaMenu
            isTransparent={isTransparent}
            onOpenChange={setMegaMenuOpen}
          />

        </div>

        {/* Mobile/Tablet Menu Trigger */}
        <div className="lg:hidden">
          {isMounted && (
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className={`h-8 w-8 ${isTransparent ? 'text-white hover:bg-white/20 hover:text-white' : ''}`}>
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] p-6">
                <nav className="flex flex-col gap-6 mt-8 pl-2">
                  <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="text-sm font-bold uppercase tracking-widest hover:text-primary/70 transition-colors">Home</Link>
                  <Link href="/products?category=men" onClick={() => setIsMobileMenuOpen(false)} className="text-sm font-medium uppercase tracking-wide hover:text-primary/70 transition-colors">Men</Link>
                  <Link href="/products?category=women" onClick={() => setIsMobileMenuOpen(false)} className="text-sm font-medium uppercase tracking-wide hover:text-primary/70 transition-colors">Women</Link>
                  <Link href="/products?category=accessories" onClick={() => setIsMobileMenuOpen(false)} className="text-sm font-medium uppercase tracking-wide hover:text-primary/70 transition-colors">Accessories</Link>
                  <Link href="/collections" onClick={() => setIsMobileMenuOpen(false)} className="text-sm font-medium uppercase tracking-wide hover:text-primary/70 transition-colors">Collections</Link>
                  <Link href="/account" onClick={() => setIsMobileMenuOpen(false)} className="text-sm font-medium border-t pt-6 mt-2 uppercase tracking-wide hover:text-primary/70 transition-colors">My Account</Link>
                </nav>
              </SheetContent>
            </Sheet>
          )}
        </div>

        {/* Center: Logo */}
        <Logo />

        {/* Right: Actions */}
        <div className="flex items-center gap-2 md:gap-4 justify-end">
          {/* Shop Link (Desktop only extra) */}
          <Link href="/products" className={`hidden xl:block text-xs font-medium uppercase mr-2 tracking-widest hover-underline-animation ${isTransparent ? 'text-white' : 'hover:text-primary/70'}`}>
            The Shop
          </Link>
          <Link href="/blog" className={`hidden xl:block text-xs font-medium uppercase mr-2 tracking-widest hover-underline-animation ${isTransparent ? 'text-white' : 'hover:text-primary/70'}`}>
            Vybn Stories
          </Link>

          <Link
            href="/products"
            className={`flex items-center justify-center h-8 w-8 rounded-md transition-colors ${isTransparent
              ? 'text-white hover:bg-white/20'
              : 'text-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
          >
            <Search className="h-4 w-4" />
          </Link>

          <Link
            href="/wishlist"
            className={`flex items-center justify-center h-8 w-8 rounded-md transition-colors ${isTransparent
              ? 'text-white hover:bg-white/20'
              : 'text-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
          >
            <Heart className="h-4 w-4" />
          </Link>

          {user ? (
            <DropdownMenu>
              <UserDropdown user={user} isTransparent={isTransparent} />
            </DropdownMenu>
          ) : (
            <Link
              href="/login"
              className={`flex items-center justify-center h-8 w-8 rounded-md transition-colors ${isTransparent
                ? 'text-white hover:bg-white/20'
                : 'text-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
            >
              <LogIn className="h-4 w-4" />
            </Link>
          )}

          <CartSheet isTransparent={isTransparent} />
        </div>
      </div>
    </header>
  )
}

function UserDropdown({ user, isTransparent }: { user: SupabaseUser, isTransparent: boolean }) {
  const [role, setRole] = useState<string | null>(null)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    async function getRole() {
      const { data } = await supabase.from('users').select('role').eq('id', user.id).single()
      if (data) setRole(data.role)
    }
    getRole()
  }, [user.id])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.replace('/')
    router.refresh()
  }

  return (
    <>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className={`h-8 w-8 ${isTransparent ? 'text-white hover:bg-white/20 hover:text-white' : ''}`}>
          <UserIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <span className="text-sm font-medium leading-none">My Account</span>
            <span className="text-[10px] text-muted-foreground leading-none truncate max-w-[150px] uppercase font-mono tracking-tighter">
              {role || 'Customer'}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/account">My Profile</Link>
        </DropdownMenuItem>

        {/* Staff Console Links */}
        {(role === 'admin' || role === 'blogger') && (
          <DropdownMenuItem asChild>
            <Link href={role === 'blogger' ? "/blogger" : "/admin/dashboard"}>
              {role === 'blogger' ? "Blogger Console" : "Admin Console"}
            </Link>
          </DropdownMenuItem>
        )}
        {role === 'seller' && (
          <DropdownMenuItem asChild>
            <Link href="/pos">Seller Console</Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="text-red-500">
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </>
  )
}
