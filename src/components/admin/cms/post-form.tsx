"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { toast } from 'sonner'
import { MediaPicker } from '@/components/ui/media-picker'
import { MarkdownEditor } from "@/components/ui/markdown-editor"
import { Controller } from "react-hook-form"
import { Image as ImageIcon, X } from 'lucide-react'
import Image from 'next/image'

const postSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  slug: z.string().min(2, "Slug is required"),
  content: z.string(),
  image_url: z.string(),
  published: z.boolean(),
})

type PostFormValues = z.infer<typeof postSchema>

interface PostFormProps {
  initialData?: any
  redirectPath?: string
}

export function PostForm({ initialData, redirectPath = '/admin/cms' }: PostFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postSchema) as any,
    defaultValues: {
      title: initialData?.title || '',
      slug: initialData?.slug || '',
      content: initialData?.content || '',
      image_url: initialData?.image_url || '',
      published: initialData?.published ?? false,
    },
  })
  
  // Auto-generate slug from title
  const title = form.watch('title')

  useEffect(() => {
    if (!initialData && title) {
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
      form.setValue('slug', slug)
    }
  }, [title, form, initialData])

  async function onSubmit(data: PostFormValues) {
    try {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) throw new Error("Not authenticated")

      const payload = {
        ...data,
        author_id: user.id
      }

      if (initialData) {
        const { error } = await supabase
          .from('posts')
          .update(payload)
          .eq('id', initialData.id)
        
        if (error) throw error
        toast.success("Post updated successfully")
      } else {
        const { error } = await supabase
          .from('posts')
          .insert(payload)
        
        if (error) throw error
        toast.success("Post created successfully")
      }

      router.push(redirectPath)
      router.refresh()
    } catch (error: any) {
      console.error(error)
      toast.error(error.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  const imageUrl = form.watch('image_url')

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-widest">
            {initialData ? 'Edit Post' : 'New Post'}
          </h1>
          <p className="text-muted-foreground">
            {initialData ? 'Update your blog content' : 'Share your story with the world'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : initialData ? 'Update Post' : 'Publish Post'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Content</CardTitle>
              <CardDescription>The main body of your blog post. Supports Markdown.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input {...form.register('title')} placeholder="Enter a catchy title" />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input {...form.register('slug')} placeholder="post-url-slug" />
              </div>
              
              
              <div className="space-y-2">
                <Label>Content</Label>
                <Controller
                  name="content"
                  control={form.control}
                  render={({ field }) => (
                    <MarkdownEditor
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="# Your markdown content here..."
                      minHeight="500px"
                    />
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Featured Image</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                {imageUrl ? (
                  <div className="relative aspect-video rounded-lg overflow-hidden border">
                    <Image src={imageUrl} alt="Featured" fill className="object-cover" />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 h-6 w-6"
                      onClick={() => form.setValue('image_url', '')}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <MediaPicker
                    initialBucket="blog-assets"
                    onSelect={(urls) => form.setValue('image_url', urls[0])}
                    trigger={
                      <div className="aspect-video rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-secondary/50 transition-colors">
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Select Image</span>
                      </div>
                    }
                  />
                )}
                <div className="space-y-2">
                  <Label>Or Image URL</Label>
                  <Input {...form.register('image_url')} placeholder="https://..." />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status & Visibility</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Published</Label>
                  <p className="text-xs text-muted-foreground italic">Make this post visible to everyone</p>
                </div>
                <Switch 
                  checked={form.watch('published')} 
                  onCheckedChange={(val) => form.setValue('published', val)} 
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
