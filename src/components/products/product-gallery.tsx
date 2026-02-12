"use client"

import * as React from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

/**
 * Represent-style gallery (matches your screenshot)
 *
 * Layout:
 * - Full height (inherits from parent: 100dvh)
 * - Left column: square (1:1) thumbnail tiles, background #EBEBEB
 * - Right column: main image, object-contain
 * - Prev/Next arrows centered vertically
 *
 * Notes:
 * - This is purely UI; does NOT change any product logic.
 * - Works with your existing imagesToShow array.
 */

interface ProductGalleryProps {
  images: any[]
  className?: string
  imageClassName?: string
  thumbClassName?: string
}

function normalizeSrc(img: any) {
  return img?.url || img?.image_url || img?.src || ""
}

function normalizeAlt(img: any, index: number) {
  return img?.alt || `Product image ${index + 1}`
}

export function ProductGallery({
  images,
  className,
  imageClassName,
  thumbClassName,
}: ProductGalleryProps) {
  const safeImages = Array.isArray(images) ? images : []
  const total = safeImages.length

  const [index, setIndex] = React.useState(0)

  React.useEffect(() => {
    setIndex(0)
  }, [total])

  const current = safeImages[index]
  const src = current ? normalizeSrc(current) : ""

  const canPrev = index > 0
  const canNext = index < total - 1
  const thumbsRef = React.useRef<HTMLDivElement | null>(null)
  const thumbRefs = React.useRef<(HTMLButtonElement | null)[]>([])


  const prev = () => {
    if (!canPrev) return
    setIndex((i) => Math.max(0, i - 1))
  }

  const next = () => {
    if (!canNext) return
    setIndex((i) => Math.min(total - 1, i + 1))
  }

  // Keyboard navigation
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev()
      if (e.key === "ArrowRight") next()
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canPrev, canNext])
  React.useEffect(() => {
    const el = thumbRefs.current[index]
    if (!el) return

    el.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    })
  }, [index])


  return (
    <div className={cn("h-full w-full", className)}>
      <div className="grid h-full w-full grid-cols-[96px_1fr] md:grid-cols-[110px_1fr]">
        {/* LEFT THUMBNAILS */}
        <div
          ref={thumbsRef}
          className="h-full overflow-y-auto border-r hide-scrollbar border-black/10"
        >

          <div className="flex flex-col">
            {safeImages.map((img, i) => {
              const tSrc = normalizeSrc(img)
              const isActive = i === index

              return (
                <button
                  ref={(el) => {
                    thumbRefs.current[i] = el
                  }}
                  key={img?.id || tSrc || i}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={cn(
                    "relative aspect-square w-full",
                    "border-b border-black/10",
                    "bg-[#EBEBEB]",
                    "focus:outline-none",
                    isActive && "ring-1 ring-black ring-inset",
                    thumbClassName
                  )}
                  aria-label={`View image ${i + 1}`}
                >
                  {tSrc ? (
                    <Image
                      src={tSrc}
                      alt={normalizeAlt(img, i)}
                      fill
                      sizes="110px"
                      className="object-contain p-2"
                    />
                  ) : null}
                </button>
              )
            })}

            {/* If no images */}
            {total === 0 && (
              <div className="p-4 text-xs text-muted-foreground">No images</div>
            )}
          </div>
        </div>

        {/* RIGHT MAIN IMAGE */}
        <div className="relative h-full w-full bg-[#EBEBEB] border-l border-black/10">
          {src ? (
            <Image
              src={src}
              alt={normalizeAlt(current, index)}
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className={cn("object-contain", imageClassName)}
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-sm text-muted-foreground">
              No image
            </div>
          )}

          {/* Prev */}
          {total > 1 && (
            <button
              type="button"
              onClick={prev}
              disabled={!canPrev}
              aria-label="Previous image"
              className={cn(
                "absolute left-4 top-1/2 -translate-y-1/2",
                "h-10 w-10 flex items-center justify-center",
                "text-black/70 hover:text-black",
                "disabled:opacity-30 disabled:cursor-not-allowed"
              )}
            >
              <span className="text-3xl leading-none">‹</span>
            </button>
          )}

          {/* Next */}
          {total > 1 && (
            <button
              type="button"
              onClick={next}
              disabled={!canNext}
              aria-label="Next image"
              className={cn(
                "absolute right-4 top-1/2 -translate-y-1/2",
                "h-10 w-10 flex items-center justify-center",
                "text-black/70 hover:text-black",
                "disabled:opacity-30 disabled:cursor-not-allowed"
              )}
            >
              <span className="text-3xl leading-none">›</span>
            </button>
          )}

          {/* Counter bottom-left (optional, like your old one) */}
          {total > 0 && (
            <div className="absolute left-6 bottom-6 text-sm tracking-wide text-black/80">
              {index + 1} / {total}
            </div>
          )}
        </div>
      </div>
    </div >
  )
}
