"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { DataTable } from '@/components/ui/data-table'
import { columns, Post } from '@/components/admin/cms/columns'
import { Plus, Check, X, ShieldAlert } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

export function BlogManager({ redirectPath = '/admin/cms' }: { redirectPath?: string }) {
  const [posts, setPosts] = useState<Post[]>([])
  const [selectedPosts, setSelectedPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => { fetchPosts() }, [])

  async function fetchPosts() {
     const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false })
     if(data) setPosts(data)
     if(error) toast.error("Failed to fetch posts")
  }

  async function handleDelete(id: string) {
    if(!confirm('Delete post?')) return
    const { error } = await supabase.from('posts').delete().eq('id', id)
    if (!error) {
        toast.success("Post deleted")
        setPosts(posts.filter(p => p.id !== id))
    } else {
        toast.error("Failed to delete post")
    }
  }

  async function handleBulkStatusChange(published: boolean) {
    if (selectedPosts.length === 0) return
    
    try {
      setLoading(true)
      const ids = selectedPosts.map(p => p.id)
      const { error } = await supabase
        .from('posts')
        .update({ published })
        .in('id', ids)

      if (error) throw error

      toast.success(`Updated ${ids.length} posts to ${published ? 'Published' : 'Draft'}`)
      
      // Update local state
      setPosts(prev => prev.map(p => 
        ids.includes(p.id) ? { ...p, published } : p
      ))
      setSelectedPosts([]) // Reset selection
    } catch (error: any) {
      toast.error(error.message || "Bulk update failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h2 className="text-xl font-bold">Blog Stories</h2>
            <p className="text-sm text-muted-foreground italic">Manage your blog content and visibility.</p>
        </div>

        <div className="flex items-center gap-2">
            {selectedPosts.length > 0 && (
                <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-lg border animate-in slide-in-from-top-2">
                    <span className="text-xs font-bold uppercase tracking-widest mr-2">{selectedPosts.length} selected</span>
                    <Button 
                        size="sm" 
                        variant="default" 
                        className="h-8 text-[10px] font-black uppercase tracking-widest bg-green-600 hover:bg-green-700"
                        onClick={() => handleBulkStatusChange(true)}
                        disabled={loading}
                    >
                        <Check className="w-3 h-3 mr-1" /> Publish
                    </Button>
                    <Button 
                        size="sm" 
                        variant="outline" 
                        className="h-8 text-[10px] font-black uppercase tracking-widest"
                        onClick={() => handleBulkStatusChange(false)}
                        disabled={loading}
                    >
                        <X className="w-3 h-3 mr-1" /> Unpublish
                    </Button>
                </div>
            )}
            <Link href={`${redirectPath}/new`}>
                <Button>
                    <Plus className="h-4 w-4 mr-2" /> Write Post
                </Button>
            </Link>
        </div>
      </div>

       <DataTable 
            columns={columns} 
            data={posts} 
            searchKey="title"
            meta={{
                deletePost: handleDelete,
                redirectPath
            }}
            onSelectedRowsChange={setSelectedPosts}
            initialColumnVisibility={{
                slug: false
            }}
       />
    </div>
  )
}
