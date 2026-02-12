"use client"

import * as React from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import Image from "next/image"
import { Category, getCategoriesWithChildren } from "@/lib/services/categories"
import { ChevronRight } from "lucide-react"

export function MegaMenu({
  isTransparent = false,
  onOpenChange,
}: {
  isTransparent?: boolean
  onOpenChange?: (open: boolean) => void
}) {

  const [categories, setCategories] = React.useState<Category[]>([])
  const [mounted, setMounted] = React.useState(false)
  const [activeCategory, setActiveCategory] = React.useState<string | null>(null)
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null)

  React.useEffect(() => {
    setMounted(true)
    async function loadCategories() {
      const data = await getCategoriesWithChildren()
      // @ts-ignore - The return type of getCategoriesWithChildren implies children but might need strict typing if not auto-inferred correctly in this context
      setCategories(data || [])
    }
    loadCategories()
  }, [])

  const getCategoryImage = (name: string) => {
    const cat = categories.find(c => c.name.toLowerCase() === name.toLowerCase())
    return cat?.image_url
  }

  const handleMouseEnter = (category: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    setActiveCategory(category)
    onOpenChange?.(true)
  }

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    timeoutRef.current = setTimeout(() => {
      setActiveCategory(null)
      onOpenChange?.(false)
    }, 150)
  }


  const handleSidebarEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  const handleSidebarLeave = () => {
    handleMouseLeave()
  }

  if (!mounted) return (
    <div className="flex gap-4 px-4 opacity-0">
      <div className="h-4 w-12 bg-gray-200 rounded animate-pulse" />
      <div className="h-4 w-12 bg-gray-200 rounded animate-pulse" />
      <div className="h-4 w-12 bg-gray-200 rounded animate-pulse" />
    </div>
  )

  const navItems = ["men", "women", "accessories"]

  // Find the currently active category object to get its children
  const activeCategoryData = categories.find(c => c.slug === activeCategory)
  const activeCategoryChildren = activeCategoryData?.children || []
  // Sort children by display_order
  const sortedChildren = [...activeCategoryChildren].sort((a, b) => a.display_order - b.display_order)

  return (
    <>
      {/* Trigger Links */}
      <nav className="flex items-center gap-6" onMouseLeave={handleMouseLeave}>
        {navItems.map((item) => (
          <div
            key={item}
            onMouseEnter={() => handleMouseEnter(item)}
            className="relative h-full flex items-center"
          >
            <Link
              href={`/products?category=${item}`}
              className={cn(
                "text-[12px] font-medium uppercase tracking-widest hover-underline-animation py-2",
                isTransparent ? "text-white" : "text-foreground",
                activeCategory === item && "text-primary/70" // Highlight active
              )}
            >
              {item}
            </Link>
          </div>
        ))}
      </nav>

      {/* Sidebar Panel */}
      <div
        className={cn(
          "fixed left-0 top-(--navbar-height,3.5rem) md:top-16 bottom-0 w-full md:w-[50vw] bg-background border-r shadow-2xl z-40 transition-transform duration-300 ease-in-out transform",
          activeCategory ? "translate-x-0" : "-translate-x-full"
        )}
        onMouseEnter={handleSidebarEnter}
        onMouseLeave={handleSidebarLeave}
      >
        <div className="flex h-full">
          {/* Left Side: Navigation Links */}
          <div className="w-1/3 min-w-[250px] p-8 flex flex-col h-full overflow-y-auto border-r bg-background z-10 relative">
            <div className="flex-1">
              <h2 className="text-xl font-bold uppercase tracking-widest mb-6">
                {activeCategory === "men" && "Men's"}
                {activeCategory === "women" && "Women's"}
                {activeCategory === "accessories" && "Accessories"}
              </h2>

              {sortedChildren.length > 0 ? (
                <CategoryLinks
                  items={sortedChildren.map(child => ({
                    name: child.name,
                    href: `/products?category=${child.slug}`
                  }))}
                />
              ) : (
                <p className="text-muted-foreground text-sm">No items found.</p>
              )}

            </div>

            {/* Footer in Left Sidebar */}
            <div className="pt-6 mt-6 border-t border-black space-y-3">
              <Link href="/collections" className="block text-sm font-medium text-muted-foreground 
              hover:text-foreground transition-colors duration-200 ease-in-out">
                All Collections
              </Link>
              <Link href="/pages/about" className="block text-sm font-medium text-muted-foreground 
              hover:text-foreground transition-colors duration-200 ease-in-out">
                Our Story
              </Link>
            </div>
          </div>

          {/* Right Side: Full Height Image */}
          <div className="flex-1 relative h-full bg-muted">
            {activeCategory && getCategoryImage(activeCategory) ? (
              <Image
                src={getCategoryImage(activeCategory)!}
                alt={activeCategory}
                fill
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-neutral-100 flex items-center justify-center text-muted-foreground">
                <span className="uppercase tracking-widest text-sm">No Image Available</span>
              </div>
            )}
            {/* Overlay Text on Image (Optional, matches Represent style often) */}
            <div className="absolute inset-0 bg-black/10" />
            <div className="absolute bottom-8 left-8 text-white z-10">
              <p className="text-3xl font-black uppercase tracking-tighter mb-2">
                {activeCategory}
              </p>
              <Link
                href={`/products?gender=${activeCategory}`}
                className="inline-flex items-center text-sm font-bold uppercase tracking-widest hover:underline"
              >
                Shop Now <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Backdrop overlay */}
      <div
        className={cn(
          "fixed inset-0 top-(--navbar-height,3.5rem) md:top-16 bg-black/20 backdrop-blur-sm z-30 transition-opacity duration-300",
          activeCategory ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        )}
        onMouseEnter={handleMouseLeave} // Close if touching backdrop
      />
    </>
  )
}

function CategoryLinks({ items }: { items: { name: string, href: string }[] }) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.name}>
          <Link
            href={item.href}
            className="group flex items-center justify-between text-base font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            {item.name}
            <ChevronRight className="h-4 w-4 opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

