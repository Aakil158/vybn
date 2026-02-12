'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Product } from '@/lib/types/product'
import { ProductCard } from '../products/product-card'

interface FeaturedProductsGridViewProps {
  products: Product[]
  fallback: {
    title?: string
    subtitle?: string
    ctaText?: string
    ctaLink?: string
    alignment?: 'left' | 'center' | 'right' 
  }
}

export function FeaturedProductsGridView({ products, fallback }: FeaturedProductsGridViewProps) {
  const alignment = fallback.alignment || 'center'

  return (
    <section className="relative w-full bg-white text-black py-24 md:py-32">
      <div className="container mx-auto px-4">
        
        {/* Section Header */}
        {(fallback.title || fallback.subtitle) && (
          <div className={cn(
            "mb-12 md:mb-16 space-y-4",
            alignment === 'center' ? "text-center mx-auto max-w-2xl" : "text-left"
          )}>
            {fallback.subtitle && (
              <span className="text-sm font-bold uppercase tracking-widest text-neutral-500">
                {fallback.subtitle}
              </span>
            )}
            {fallback.title && (
              <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter">
                {fallback.title}
              </h2>
            )}
          </div>
        )}

        {/* Product Grid - Dynamic based on count */}
        <div className={cn(
            "grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-16",
            products.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
        )}>
            {products.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                />
            ))}
        </div>

        {/* Section CTA */}
        {fallback.ctaText && fallback.ctaLink && (
            <div className={cn(
                "mt-12 md:mt-16",
                alignment === 'center' ? "text-center" : "text-left"
            )}>
                <Button 
                    asChild 
                    size="lg" 
                    className="border border-black px-10 relative overflow-hidden group bg-transparent text-black backdrop-blur-md hover:bg-neutral-50/50 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] transition-all duration-300 border h-14 uppercase tracking-[0.2em] font-bold text-xs"
                >
                    <Link href={fallback.ctaLink}>
                        <span className="relative z-10 flex items-center gap-2">
                            {fallback.ctaText}
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </span>
                        {/* Liquid Reflection Effect */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/40 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
                    </Link>
                </Button>
            </div>
        )}

      </div>
    </section>
  )
}
