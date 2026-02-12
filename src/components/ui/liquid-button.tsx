import * as React from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface LiquidButtonProps extends React.ComponentProps<typeof Button> {
  text?: string
}

export function LiquidButton({ className, text, children, ...props }: LiquidButtonProps) {
  const content = text || children

  return (
    <Button
      className={cn(
        "group relative overflow-hidden bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 hover:border-white/40 uppercase font-bold tracking-widest transition-all duration-300",
        className
      )}
      {...props}
    >
      <div className="absolute inset-0 flex items-center justify-center translate-y-0 transition-transform duration-300 group-hover:-translate-y-full">
        {content}
      </div>
      <div className="absolute inset-0 flex items-center justify-center translate-y-full transition-transform duration-300 group-hover:translate-y-0">
        {content}
      </div>
      {/* Invisible copy to set width */}
      <span className="opacity-0 px-2">{content}</span>
    </Button>
  )
}
