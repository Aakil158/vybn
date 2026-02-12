'use client'

import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { LiquidButton } from '@/components/ui/liquid-button'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

interface ContentSectionProps {
  imageSrc: string
  mobileImageSrc?: string
  title: string
  subtitle?: string
  ctaText: string
  alignment?: 'left' | 'right' | 'center'
  aspectRatio?: 'portrait' | 'square' | 'landscape'
}


export function ContentSection({
  imageSrc,
  mobileImageSrc,
  title,
  subtitle,
  ctaText,
  alignment = 'center',
  aspectRatio = 'portrait'
}: ContentSectionProps) {
  
  return (
    <section className="relative w-full h-screen md:h-[90vh]">
      <div className="absolute inset-0">
          {/* Desktop Image */}
          <div className={cn("absolute inset-0", mobileImageSrc && "hidden md:block")}>
              <Image
                src={imageSrc}
                alt={title}
                fill
                className="object-cover"
              />
          </div>
          {/* Mobile Image */}
          {mobileImageSrc && (
              <div className="absolute inset-0 block md:hidden">
                  <Image
                    src={mobileImageSrc}
                    alt={title}
                    fill
                    className="object-cover"
                  />
              </div>
          )}
          <div className="absolute inset-0 bg-black/20" /> 
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
        className="relative z-10 h-full w-full flex flex-col justify-end pb-24 px-6 md:px-12"
      >
        <div className={cn(
          "flex flex-col w-full text-white",
          alignment === 'center' ? "items-center text-center" : 
          alignment === 'right' ? "items-end text-right" : "items-start text-left"
        )}>
          {subtitle && (
            <span className="text-sm font-medium uppercase tracking-wide text-white/90 mb-2">
              {subtitle}
            </span>
          )}
          <h2 className="text-2xl font-black uppercase tracking-tighter mb-6 leading-none">
            {title}
          </h2>
          <LiquidButton className="min-w-[160px] h-11 text-xs">
            {ctaText}
          </LiquidButton>
        </div>
      </motion.div>
    </section>
  )
}

