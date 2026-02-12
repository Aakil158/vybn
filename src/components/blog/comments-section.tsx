"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'
import Link from 'next/link'
import { MessageSquare, Send, AlertCircle } from 'lucide-react'

interface Comment {
  id: string
  content: string
  created_at: string
  user_id: string
  user: {
    full_name: string
    profile_image_url: string
  }
}

interface CommentsSectionProps {
  postId: string
}

export function CommentsSection({ postId }: CommentsSectionProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    fetchComments()
    
    // Subscribe to changes
    const channel = supabase
      .channel('blog_comments')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'blog_comments',
        filter: `post_id=eq.${postId}`
      }, () => {
          fetchComments()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [postId])

  async function fetchComments() {
    const { data } = await supabase
      .from('blog_comments')
      .select(`
        id,
        content,
        created_at,
        user_id,
        user:users(full_name, profile_image_url)
      `)
      .eq('post_id', postId)
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
    
    if (data) setComments(data as any)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!newComment.trim()) return

    // Spam protection: Check for links or html or files/images
    const urlPattern = /(https?:\/\/[^\s]+)/g
    const htmlPattern = /<[^>]*>/g
    const imageMarkdownPattern = /!\[.*\]\(.*\)/g
    const linkMarkdownPattern = /\[.*\]\(.*\)/g
    
    if (
        urlPattern.test(newComment) || 
        htmlPattern.test(newComment) || 
        imageMarkdownPattern.test(newComment) || 
        linkMarkdownPattern.test(newComment)
    ) {
      toast.error("Links, images, and HTML are NOT allowed in comments for security.")
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase
        .from('blog_comments')
        .insert({
          post_id: postId,
          user_id: user.id,
          content: newComment.trim()
        })
      
      if (error) throw error
      
      setNewComment('')
      toast.success("Comment posted!")
      fetchComments()
    } catch (error: any) {
      toast.error("Failed to post comment")
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: string) {
      if (!confirm("Are you sure you want to delete this thought?")) return
      
      try {
          const { error } = await supabase
              .from('blog_comments')
              .delete()
              .eq('id', id)
          
          if (error) throw error
          toast.success("Comment deleted")
          fetchComments()
      } catch (error) {
          toast.error("Failed to delete comment")
      }
  }

  async function handleUpdate(id: string) {
    if (!editContent.trim()) return
    
    setLoading(true)
    try {
        const { error } = await supabase
            .from('blog_comments')
            .update({ content: editContent.trim() })
            .eq('id', id)
        
        if (error) throw error
        
        setEditingId(null)
        toast.success("Comment updated")
        fetchComments()
    } catch (error) {
        toast.error("Failed to update comment")
    } finally {
        setLoading(false)
    }
  }

  return (
    <div className="space-y-12 mt-20 pt-12 border-t-2 border-black/5">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
            <div className="bg-black text-white p-2 rounded-sm italic">
                <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="text-2xl font-black uppercase tracking-tighter italic">Voice Your vybn ({comments.length})</h3>
        </div>
      </div>

      {/* Comment Form */}
      {user ? (
        <form onSubmit={handleSubmit} className="bg-muted/30 p-8 rounded-2xl border-2 border-black/5 space-y-4">
            <div className="flex gap-4 items-start">
                <Avatar className="w-12 h-12 border-2 border-white shadow-sm">
                    <AvatarImage src={user.user_metadata?.avatar_url || user.user_metadata?.profile_image_url} />
                    <AvatarFallback className="bg-black text-white font-black">{user.user_metadata?.full_name?.charAt(0) || user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-4">
                    <Textarea 
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="What's your take? Just thoughts, no links please."
                        className="min-h-[120px] bg-white border-black/10 focus-visible:ring-black rounded-xl resize-none"
                    />
                    <div className="flex items-center justify-between">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold flex items-center gap-2 italic">
                            <AlertCircle className="w-3 h-3" /> Spam protection active
                        </p>
                        <Button type="submit" disabled={loading || !newComment.trim()} className="bg-black hover:bg-black/90 text-white rounded-full px-8 font-black uppercase tracking-widest text-[10px]">
                            {loading ? 'Sending...' : 'Post Thought'}
                            <Send className="w-3 h-3 ml-2" />
                        </Button>
                    </div>
                </div>
            </div>
        </form>
      ) : (
        <div className="bg-black text-white p-10 rounded-3xl text-center space-y-6 flex flex-col items-center">
            <h4 className="text-2xl font-black uppercase tracking-widest">Join the conversation</h4>
            <p className="text-white/60 max-w-sm italic">You need to be part of the community to share your thoughts.</p>
            <Link href={`/login?redirect=/blog`}>
                <Button variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-black rounded-full font-black uppercase tracking-widest text-[10px] px-10">Sign In to Comment</Button>
            </Link>
        </div>
      )}

      {/* Comment List */}
      <div className="space-y-10">
        {comments.map((comment) => (
          <div key={comment.id} className="group relative flex gap-6 pb-10 border-b border-black/5 last:border-0 last:pb-0">
            <Avatar className="w-14 h-14 border-2 border-white shadow-md">
              <AvatarImage src={comment.user?.profile_image_url} />
              <AvatarFallback className="bg-muted text-black font-black">{comment.user?.full_name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-black text-sm uppercase tracking-tight italic underline decoration-black/10 underline-offset-4">{comment.user?.full_name || 'VYBN Insider'}</p>
                <div className="flex items-center gap-4">
                    {user?.id === comment.user_id && (
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                                onClick={() => {
                                    setEditingId(comment.id)
                                    setEditContent(comment.content)
                                }}
                                className="text-[10px] font-black uppercase tracking-widest hover:text-primary transition-colors"
                            >
                                Edit
                            </button>
                            <span className="text-black/10">|</span>
                            <button 
                                onClick={() => handleDelete(comment.id)}
                                className="text-[10px] font-black uppercase tracking-widest hover:text-destructive transition-colors"
                            >
                                Delete
                            </button>
                        </div>
                    )}
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                        {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                    </span>
                </div>
              </div>
              
              {editingId === comment.id ? (
                  <div className="space-y-3 mt-2">
                      <Textarea 
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="bg-muted/50 border-black/10 focus-visible:ring-black rounded-xl resize-none"
                      />
                      <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            onClick={() => handleUpdate(comment.id)}
                            disabled={loading || !editContent.trim()}
                            className="bg-black text-white text-[10px] font-bold uppercase"
                          >
                              {loading ? 'Saving...' : 'Save Changes'}
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => setEditingId(null)}
                            className="text-[10px] font-bold uppercase"
                          >
                              Cancel
                          </Button>
                      </div>
                  </div>
              ) : (
                  <p className="text-sm text-foreground/80 leading-relaxed font-medium italic">"{comment.content}"</p>
              )}
            </div>
          </div>
        ))}
        {comments.length === 0 && (
            <div className="py-20 text-center border-2 border-dashed border-black/5 rounded-3xl">
                <p className="text-muted-foreground italic uppercase tracking-widest text-[10px] font-bold">Silence is golden, but we want to hear from you.</p>
            </div>
        )}
      </div>
    </div>
  )
}
