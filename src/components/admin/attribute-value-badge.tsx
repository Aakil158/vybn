"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Trash2 } from "lucide-react"

interface AttributeValueBadgeProps {
  attributeName: string
  value: string | { name: string, value: string }
  colorValue?: string // Direct color value override
  onRemove?: () => void
  className?: string
  size?: "sm" | "md"
}

export function AttributeValueBadge({
  attributeName,
  value,
  colorValue,
  onRemove,
  className,
  size = "md"
}: AttributeValueBadgeProps) {
  
  // Resolve display name and underlying value
  const displayName = typeof value === 'object' && value !== null && 'name' in value 
    ? value.name 
    : String(value)
    
  let resolvedColor = typeof value === 'object' && value !== null && 'value' in value
    ? value.value
    : colorValue

  // Ensure hex colors have # prefix
  if (resolvedColor && !resolvedColor.startsWith('#') && !resolvedColor.startsWith('rgb') && !resolvedColor.startsWith('hsl')) {
      // Simple heuristic: if it looks like a hex code (3 or 6 chars, alphanumeric), add #
      if (/^[0-9A-Fa-f]{3,6}$/.test(resolvedColor)) {
          resolvedColor = `#${resolvedColor}`
      }
  }

  const isColor = !!resolvedColor

  return (
    <Badge 
      variant="secondary" 
      className={cn(
        "flex items-center gap-1.5 transition-all",
        size === "sm" && "px-1.5 py-0.5 text-[10px] h-5",
        size === "md" && "px-2 py-1 text-xs",
        className
      )}
    >
      {/* Attribute Name Label (optional style) */}
      {/* <span className="opacity-70 font-normal uppercase tracking-tighter mr-0.5">{attributeName}: </span> */}
      
      {isColor && (
        <div 
          className="rounded-full border shadow-sm ring-1 ring-inset ring-black/5"
          style={{ 
            backgroundColor: resolvedColor,
            width: size === "sm" ? "8px" : "12px",
            height: size === "sm" ? "8px" : "12px"
          }} 
        />
      )}
      
      <span className="font-medium">{displayName}</span>

      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className={cn(
            "ml-1 rounded-full p-0.5 hover:bg-destructive/10 hover:text-destructive transition-colors focus:outline-none",
            size === "sm" && "-mr-0.5",
          )}
        >
          <Trash2 className={cn(
             "opacity-70 group-hover:opacity-100",
             size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"
          )} />
          <span className="sr-only">Remove</span>
        </button>
      )}
    </Badge>
  )
}
