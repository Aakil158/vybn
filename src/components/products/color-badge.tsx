"use client"

import { cn } from "@/lib/utils"

interface ColorBadgeProps {
  color: string
  selected?: boolean
  onClick?: () => void
  size?: "sm" | "md" | "lg"
  className?: string
  showCheckmark?: boolean
  title?: string
}

export function ColorBadge({
  color,
  selected,
  onClick,
  size = "md",
  className,
  showCheckmark = false,
  title
}: ColorBadgeProps) {
  // Normalize color hex
  let processedColor = color.toLowerCase();
  const isHex = /^[0-9a-f]{3,8}$/i.test(processedColor);
  const finalColor = isHex ? `#${processedColor}` : processedColor;

  const sizeClasses = {
    sm: "w-3.5 h-3.5",
    md: "w-7 h-7",
    lg: "w-10 h-10"
  }

  return (
    <button
      type={onClick ? "button" : undefined}
      onClick={onClick}
      disabled={!onClick}
      title={title || color}
      className={cn(
        "relative rounded-sm transition-all flex items-center justify-center",
        sizeClasses[size],
        selected ? "ring-2 ring-primary ring-offset-1 z-10" : "hover:scale-105 border border-black/5",
        !onClick && "cursor-default",
        className
      )}
      style={{ backgroundColor: finalColor === 'white' ? '#ffffff' : (finalColor === 'black' ? '#000000' : finalColor) }}
    >
      {selected && showCheckmark && (
        <div className="bg-primary text-primary-foreground rounded-full w-3 h-3 flex items-center justify-center text-[8px] absolute -top-1 -right-1 shadow-sm border border-background">
          ✓
        </div>
      )}
      {finalColor.toLowerCase() === '#ffffff' || finalColor.toLowerCase() === 'white' ? (
        <div className="absolute inset-0 border border-black/10 rounded-sm pointer-events-none" />
      ) : null}
      <span className="sr-only">{title || color}</span>
    </button>
  )
}
