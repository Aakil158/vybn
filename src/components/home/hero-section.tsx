'use client'

import { LiquidButton } from '@/components/ui/liquid-button'
import { motion } from 'framer-motion'
import Link from 'next/link'

interface HeroSectionProps {
  title?: string
  subtitle?: string
  ctaText?: string
  ctaLink?: string
  videoUrl?: string
  imageUrl?: string
  mobileVideoUrl?: string
  mobileImageUrl?: string
}

export function HeroSection({
  title = "ARC-4 & Ultra Collection",
  subtitle = "On A Mission",
  ctaText = "Shop Now",
  ctaLink = "/products",
  videoUrl = "/home/home-video-desktop.webm",
  mobileVideoUrl,
  imageUrl,
  mobileImageUrl
}: HeroSectionProps) {
    const desktopVideo = videoUrl
    const mobileVideo = mobileVideoUrl || videoUrl
    const desktopImage = imageUrl
    const mobileImage = mobileImageUrl || imageUrl
  return (
    <section className="relative h-screen w-full overflow-hidden bg-black text-white">
      {/* Background Video/Image */}
      <div className="absolute inset-0 z-0">
        {/* Desktop Background */}
        <div className="hidden md:block absolute inset-0">
            {desktopVideo ? (
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover opacity-60"
                    poster={desktopImage}
                >
                    <source src={desktopVideo.replace('.webm', '.mov')} type="video/quicktime" />
                    <source src={desktopVideo} type="video/webm" />
                    <source src={desktopVideo.replace('.webm', '.mp4')} type="video/mp4" />
                </video>
            ) : desktopImage && (
                <img 
                    src={desktopImage} 
                    alt={title}
                    className="h-full w-full object-cover opacity-60" 
                />
            )}
        </div>

        {/* Mobile Background */}
        <div className="block md:hidden absolute inset-0">
            {mobileVideo ? (
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover opacity-60"
                    poster={mobileImage}
                >
                    <source src={mobileVideo.replace('.webm', '.mov')} type="video/quicktime" />
                    <source src={mobileVideo} type="video/webm" />
                    <source src={mobileVideo.replace('.webm', '.mp4')} type="video/mp4" />
                </video>
            ) : mobileImage && (
                <img 
                    src={mobileImage} 
                    alt={title}
                    className="h-full w-full object-cover opacity-60" 
                />
            )}
        </div>
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Content Overlay */}
      <div className="absolute inset-0 z-10 flex flex-col justify-end pb-24 md:pb-12 px-6 md:px-12">
        <div className="flex flex-col md:items-center md:justify-end w-full text-white">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="flex flex-col md:items-center gap-2 max-w-4xl"
          >
            <span className="text-sm font-bold tracking-[0.2em] uppercase text-white/80">
              Now Live
            </span>
            
            <h1 className="text-2xl font-black tracking-tighter uppercase">
              {title}
            </h1>
            
            <p className="text-sm font-medium uppercase tracking-wide mt-2 mb-8 text-white/90">
              {subtitle}
            </p>

            <Link href={ctaLink}>
                <LiquidButton 
                    className="w-full md:w-auto min-w-[200px] h-12 text-sm"
                    size="lg"
                >
                    {ctaText}
                </LiquidButton>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
