'use client'

import { useState, useRef } from 'react'
import { motion, useScroll, useMotionValueEvent } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Image from 'next/image'

interface CategoryShowcaseItem {
  id?: number | string
  name: string
  slug: string
  image: string
  video?: string
}

interface CategoryShowcaseProps {
  items?: CategoryShowcaseItem[]
}

const defaultCategories = [
  {
    id: 1,
    name: 'Hoodies',
    slug: 'hoodies',
    image: 'https://images.pexels.com/photos/6311687/pexels-photo-6311687.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    video: '/home/summer.mp4'
  },
  {
    id: 2,
    name: 'T-Shirts',
    slug: 't-shirts',
    image: 'https://images.pexels.com/photos/428340/pexels-photo-428340.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
  },
  {
    id: 3,
    name: 'Tops',
    slug: 'tops',
    image: 'https://images.pexels.com/photos/1100779/pexels-photo-1100779.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
  },
  {
    id: 4,
    name: 'Bottoms',
    slug: 'bottoms',
    image: 'https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
  },
  {
    id: 5,
    name: 'Accessories',
    slug: 'accessories',
    image: 'https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
  },
]

export function CategoryShowcase({ items }: CategoryShowcaseProps) {
  const displayItems = items && items.length > 0 ? items : defaultCategories
  const [activeItemIndex, setActiveItemIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  })

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const index = Math.min(
      Math.floor(latest * displayItems.length),
      displayItems.length - 1
    )
    setActiveItemIndex(index)
  })

  const scrollToCategory = (index: number) => {
    if (!containerRef.current) return
    const sectionHeight = containerRef.current.offsetHeight
    const scrollableHeight = sectionHeight - window.innerHeight
    const targetScroll = containerRef.current.offsetTop + (scrollableHeight * ((index + 0.5) / displayItems.length))
    window.scrollTo({ top: targetScroll, behavior: 'smooth' })
  }

  const activeCategory = displayItems[activeItemIndex]

  return (
    <section ref={containerRef} className="relative h-[300vh] bg-black text-white">
      {/* Sticky Container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">

        {/* Background Transitions */}
        <div className="absolute inset-0 z-0">
          {displayItems.map((cat, index) => (
            <motion.div
              key={cat.id || index}
              initial={{ opacity: 0 }}
              animate={{ opacity: activeItemIndex === index ? 0.6 : 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0"
            >
              {cat.video ? (
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover"
                >
                  <source src={cat.video} type="video/mp4" />
                </video>
              ) : (
                <div className="absolute inset-0">
                  <Image src={cat.image} alt={cat.name} fill className="object-cover" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/40" />
            </motion.div>
          ))}
        </div>

        {/* Text List */}
        <div className="relative z-10 flex flex-col items-center gap-1">
          <span className="text-sm font-medium uppercase tracking-wide text-white/90 mb-8">
            Collections
          </span>
          {displayItems.map((cat, index) => (
            <div
              key={cat.id || index}
              className="cursor-pointer "
              onClick={() => scrollToCategory(index)}
            >
              <motion.div
                className="flex items-center justify-center group"
                animate={{
                  opacity: activeItemIndex === index ? 1 : 0.4,
                  scale: activeItemIndex === index ? 1.1 : 1,
                }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-xl font-black uppercase tracking-tighter transition-colors group-hover:text-white">
                  {cat.name}
                </h2>
              </motion.div>
            </div>
          ))}

          {/* Discover Link */}
          <Link
            href={`/products?category=${activeCategory?.slug}`}
            className="mt-8 flex items-center gap-2 text-sm underline underline-offset-4 uppercase tracking-widest text-white hover:text-white/80 transition-colors"
          >
            Discover <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
