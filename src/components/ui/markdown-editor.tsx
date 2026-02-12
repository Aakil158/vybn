"use client"

import * as React from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { MarkdownRenderer } from "./markdown-renderer"
import { Edit2, Eye } from "lucide-react"
import { cn } from "@/lib/utils"

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  minHeight?: string
  className?: string
}

export function MarkdownEditor({ 
  value, 
  onChange, 
  placeholder = "Write your content in Markdown...", 
  minHeight = "300px",
  className 
}: MarkdownEditorProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Tabs defaultValue="edit" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-2">
          <TabsTrigger value="edit" className="text-xs uppercase tracking-widest font-bold">
            <Edit2 className="w-3 h-3 mr-2" /> Edit
          </TabsTrigger>
          <TabsTrigger value="preview" className="text-xs uppercase tracking-widest font-bold">
            <Eye className="w-3 h-3 mr-2" /> Preview
          </TabsTrigger>
        </TabsList>
        <TabsContent value="edit">
          <Textarea 
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={cn("font-mono text-sm leading-relaxed resize-y", className)}
            style={{ minHeight }}
          />
        </TabsContent>
        <TabsContent value="preview">
          <div 
            className="p-6 rounded-md border bg-muted/10 overflow-y-auto"
            style={{ minHeight }}
          >
            <MarkdownRenderer content={value || "*Nothing to preview yet...*"} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
