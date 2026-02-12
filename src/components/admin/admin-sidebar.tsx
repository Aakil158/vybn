"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart,
  Settings,
  PenTool,
  Store,
  Menu,
  LogOut,
  CreditCard,
  ListFilter,
  Tags,
  Bookmark,
  Warehouse,
  RotateCcw,
  Star,
  ImageIcon,
  LayoutTemplate,
  Gift
} from "lucide-react"
import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {}

type UserType = 'admin' | 'seller' | 'blogger' | 'customer' | null

export function AdminSidebar({ className }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [userType, setUserType] = useState<UserType>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function getUser() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            router.push('/login')
            return
        }

        // Fetch profile role (new source of truth)
        const { data: profile } = await supabase
            .from('users')
            .select('role')
            .eq('id', user.id)
            .single()
        
        const rawRole = (profile?.role || 'customer').toLowerCase()
        console.log("AdminSidebar: Fetched user", { id: user.id, rawRole })
        const determinedRole: UserType = (['admin', 'seller', 'blogger', 'customer'].includes(rawRole) ? rawRole : 'customer') as UserType
        setUserType(determinedRole)

      } catch (error) {
        console.error("Error fetching user role:", error)
      } finally {
        setLoading(false)
        console.log("AdminSidebar: Loading finished", { userType, loading: false })
      }
    }
    getUser()
  }, [supabase, router])

  const allRoutes = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      href: userType === 'blogger' ? "/blogger" : "/admin/dashboard",
      active: pathname === "/admin/dashboard" || pathname === "/blogger",
      roles: ['admin', 'seller', 'blogger']
    },
    {
      label: "Products",
      icon: Package,
      href: "/admin/products",
      active: pathname.startsWith("/admin/products"),
      roles: ['admin', 'seller']
    },
    {
      label: "Orders",
      icon: ShoppingCart,
      href: "/admin/orders",
      active: pathname.startsWith("/admin/orders"),
      roles: ['admin', 'seller']
    },
    {
      label: "Attributes",
      icon: ListFilter,
      href: "/admin/attributes",
      active: pathname.startsWith("/admin/attributes"),
      roles: ['admin', 'seller']
    },
    {
      label: "Categories",
      icon: Tags,
      href: "/admin/categories",
      active: pathname.startsWith("/admin/categories"),
      roles: ['admin']
    },
    {
      label: "Coupons",
      icon: Gift,
      href: "/admin/coupons",
      active: pathname.startsWith("/admin/coupons"),
      roles: ['admin']
    },
    {
      label: "Inventory",
      icon: Warehouse,
      href: "/admin/inventory",
      active: pathname.startsWith("/admin/inventory"),
      roles: ['admin', 'seller']
    },
    {
      label: "Media",
      icon: ImageIcon,
      href: "/admin/media",
      active: pathname.startsWith("/admin/media"),
      roles: ['admin', 'blogger']
    },
    {
      label: "Returns",
      icon: RotateCcw,
      href: "/admin/returns",
      active: pathname.startsWith("/admin/returns"),
      roles: ['admin']
    },
    {
      label: "Reviews",
      icon: Star,
      href: "/admin/reviews",
      active: pathname.startsWith("/admin/reviews"),
      roles: ['admin']
    },
    {
      label: "Customers",
      icon: Users,
      href: "/admin/customers",
      active: pathname.startsWith("/admin/customers"),
      roles: ['admin']
    },
    {
      label: "Analytics",
      icon: BarChart,
      href: "/admin/reports",
      active: pathname.startsWith("/admin/reports"),
      roles: ['admin']
    },
    {
        label: "POS",
        icon: CreditCard,
        href: "/admin/pos",
        active: pathname.startsWith("/admin/pos"),
        roles: ['admin', 'seller']
    },
    {
      label: "Home Page",
      icon: LayoutTemplate,
      href: "/admin/cms/home",
      active: pathname.startsWith("/admin/cms/home"),
      roles: ['admin']
    },
    {
      label: "Blog",
      icon: PenTool,
      href: userType === 'blogger' ? "/blogger" : "/admin/cms",
      active: pathname === "/admin/cms" || pathname === "/blogger" || (pathname.startsWith("/admin/cms") && !pathname.startsWith("/admin/cms/home")) || pathname.startsWith("/blogger"),
      roles: ['admin', 'blogger']
    },
    {
      label: "Settings",
      icon: Settings,
      href: "/admin/settings",
      active: pathname.startsWith("/admin/settings"),
      roles: ['admin']
    },
  ]

  const visibleRoutes = allRoutes.filter(route => 
    userType === 'admin' || (userType && route.roles.includes(userType))
  )

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return null // Or skeleton

  return (
    <>
      {/* Mobile Trigger - Only visible on mobile */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden fixed top-3 left-4 z-[60]">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-72 pt-0" aria-describedby="sidebar-description">
             <div id="sidebar-description" className="sr-only">Admin Navigation Menu</div>
             <SidebarContent r={visibleRoutes} onSignOut={handleSignOut} showRole={userType} isMobile={true} />
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <div className={cn("hidden border-r bg-background md:block w-72 fixed inset-y-0 left-0 z-50 h-full", className)}>
        <SidebarContent r={visibleRoutes} onSignOut={handleSignOut} showRole={userType} />
      </div>
    </>
  )
}

function SidebarContent({ r, onSignOut, showRole, isMobile }: { r: any[], onSignOut: () => void, showRole: string | null, isMobile?: boolean }) {
    return (
        <div className="space-y-4 py-4 flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/50">
          <div className="px-6 py-4">
            <Link href="/" className="flex items-center gap-2">
              <img src="/website-logo-BG-LESS.png" alt="Vybn Logo" className="h-8 w-auto" />
            </Link>
            {showRole && (
                <span className="text-xs font-mono text-muted-foreground uppercase mt-1 block px-1">
                    {showRole} Console
                </span>
            )}
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-2">
            <div className="space-y-1 pb-4">
              {r.map((route) => (
                <Link
                  key={route.label}
                  href={route.href}
                  className={cn(
                    "text-sm group flex p-3 w-full justify-start font-medium cursor-pointer hover:text-primary hover:bg-primary/10 rounded-lg transition",
                    route.active ? "text-primary bg-primary/10 font-semibold" : "text-muted-foreground"
                  )}
                >
                  <div className="flex items-center flex-1">
                    <route.icon className={cn("h-5 w-5 mr-3", route.active ? "text-primary" : "text-muted-foreground")} />
                    {route.label}
                  </div>
                </Link>
              ))}
            </div>
          </div>
          <div className="px-3 py-4 border-t bg-background">
              <Button variant="outline" className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 border-red-100" onClick={onSignOut}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
              </Button>
          </div>
        </div>
    )
}
