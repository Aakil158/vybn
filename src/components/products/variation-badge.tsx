"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

interface VariationBadgeProps {
  value: string | { name: string, value: string }
  selected?: boolean
  disabled?: boolean
  onClick?: () => void
  className?: string
  nameOnly?: boolean // If true, only show the name (e.g. for selection labels)
}

export function VariationBadge({
  value,
  selected,
  disabled,
  onClick,
  className,
  nameOnly = false
}: VariationBadgeProps) {
  const [isHovered, setIsHovered] = React.useState(false)

  // Parse display and hint values
  let mainText = ""
  let hintText = ""

  if (typeof value === "object" && value !== null) {
    mainText = value.value || value.name
    hintText = value.name
  } else {
    // String parsing logic
    const strValue = String(value)
    if (strValue.includes("-")) {
      const parts = strValue.split("-")
      hintText = parts[0].trim()
      mainText = parts[1].trim()
    } else if (strValue.includes(":")) {
      const parts = strValue.split(":")
      hintText = parts[0].trim()
      mainText = parts[1].trim()
    } else {
      mainText = strValue
      hintText = strValue
    }
  }

  // If nameOnly is true, we swap them back or just show both if needed? 
  // User specifically wants the abbreviation for display.
  // But for the label above selectors, we might want the full name. 
  // For now, let's stick to the user's primary concern: the badge itself.

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        onMouseEnter={() => !disabled && setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          "min-w-[3.5rem] h-10 px-3 border text-[11px] font-black transition-all uppercase relative flex items-center justify-center",
          selected 
            ? "bg-black text-white border-black z-10" 
            : "bg-white text-black border-black/10 hover:border-black shadow-sm",
          disabled && "opacity-20 cursor-not-allowed grayscale",
          className
        )}
      >
        {mainText}
        {disabled && !selected && (
          <div className="absolute inset-x-0 top-1/2 h-[1px] bg-black/30 -rotate-12 pointer-events-none" />
        )}
      </button>

      {/* Tooltip hint */}
      <AnimatePresence>
        {isHovered && hintText && hintText !== mainText && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.9 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-[100] pointer-events-none"
          >
            <div className="bg-black text-white text-[9px] font-bold uppercase tracking-widest px-2 py-1 whitespace-nowrap shadow-xl">
              {hintText}
              {/* Arrow */}
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-black"></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
