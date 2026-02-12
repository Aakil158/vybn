import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { format } from 'date-fns'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { CommentsSection } from '@/components/blog/comments-section'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import Link from 'next/link'
import { ArrowLeft, Clock, User, AlertCircle } from 'lucide-react'
import { Metadata } from 'next'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const supabase = await createClient()
    const { slug } = await params
    
    // For metadata, we fetch the post. If it's private, we still show title for the previewer.
    const { data: post } = await supabase
        .from('posts')
        .select('*')
        .eq('slug', slug)
        .single()

    if (!post) {
        return {
            title: 'Story Not Found | VYBN Fashion'
        }
    }

    return {
        title: `${post.published ? '' : '[DRAFT] '}${post.title} | VYBN Stories`,
        description: post.content?.replace(/[#*`_\[\]]/g, '').slice(0, 160) || 'Read more on VYBN Fashion.',
        openGraph: {
            title: post.title,
            description: post.content?.replace(/[#*`_\[\]]/g, '').slice(0, 160),
            images: post.image_url ? [post.image_url] : [],
            type: 'article',
        }
    }
}

export default async function BlogPostPage({ params }: PageProps) {
  const supabase = await createClient()
  const { slug } = await params

  // 1. Get current user profile
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = user ? await supabase.from('users').select('role').eq('id', user.id).single() : { data: null }
  const isStaff = profile && ['admin', 'blogger', 'seller'].includes(profile.role)

  // 2. Fetch post
  let query = supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)

  // Only filter by published if NOT staff
  if (!isStaff) {
    query = query.eq('published', true)
  }

  const { data: post, error } = await query.single()

  if (!post) {
    notFound()
  }

  // 3. Fetch author details manually since FK might be missing
  let authorName = 'VYBN Editorial'
  if (post.author_id) {
    const { data: author } = await supabase
      .from('users')
      .select('full_name')
      .eq('id', post.author_id)
      .single()
    
    if (author?.full_name) {
      authorName = author.full_name
    }
  }

  // 4. Fetch Related Posts (Latest 3, excluding current)
  const { data: relatedPosts } = await supabase
    .from('posts')
    .select('id, title, slug, content, image_url, created_at')
    .eq('published', true)
    .neq('id', post.id)
    .order('created_at', { ascending: false })
    .limit(3)

  // 5. JSON-LD for SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    datePublished: post.created_at,
    dateModified: post.created_at,
    author: {
        '@type': 'Person',
        name: authorName,
    },
    image: post.image_url ? [post.image_url] : [],
    description: post.content?.replace(/[#*`_\[\]]/g, '').slice(0, 160) || 'Read more on VYBN Fashion.',
  }

  return (
    <article className="container py-20 max-w-5xl mx-auto px-4 md:px-6">
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      <div className="mb-12 flex items-center justify-between">
        <Link href="/blog">
            <Button variant="ghost" className="pl-0 hover:pl-2 transition-all font-black uppercase tracking-[0.2em] text-[10px]">
                <ArrowLeft className="mr-2 h-3 w-3" /> Back to Stories
            </Button>
        </Link>
        {!post.published && (
            <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-yellow-200">
                <AlertCircle className="w-3 h-3" />
                Draft Mode
            </div>
        )}
      </div>

      <header className="mb-16 text-center space-y-8">
        <div className="flex items-center justify-center gap-6 text-[10px] text-muted-foreground uppercase tracking-[0.3em] font-black">
            <div className="flex items-center gap-2">
                <Clock className="w-3 h-3" />
                <span>{format(new Date(post.created_at), 'MMMM d, yyyy')}</span>
            </div>
            <div className="flex items-center gap-2 italic">
                <User className="w-3 h-3" />
                <span>By {authorName}</span>
            </div>
        </div>
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-[0.9] italic">
            {post.title}
        </h1>
        <div className="w-20 h-1.5 bg-black mx-auto"></div>
      </header>
      
      {post.image_url && (
        <div className="relative w-full mb-20 rounded-2xl overflow-hidden flex justify-center">
          <Image
            src={post.image_url}
            alt={post.title}
            width={1200}
            height={630}
            className="w-auto h-auto max-h-[60vh] object-contain"
            priority
          />
        </div>
      )}

      <div className="prose dark:prose-invert prose-lg max-w-none mx-auto mb-20 prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tighter prose-headings:italic prose-p:leading-relaxed prose-p:text-foreground/90 prose-blockquote:border-l-4 prose-blockquote:border-black prose-blockquote:italic prose-blockquote:bg-muted/30 prose-blockquote:p-6 prose-blockquote:rounded-r-xl">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            img: ({node, ...props}) => (
                <span className="relative w-full my-12 rounded-2xl overflow-hidden flex justify-center">
                     {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img {...props} className="object-contain w-auto h-auto max-h-[80vh]" alt={props.alt || ''} />
                </span>
            )
          }}
        >
          {post.content}
        </ReactMarkdown>
      </div>

      <hr className="my-12 border-muted" />

      {relatedPosts && relatedPosts.length > 0 && (
        <section className="mb-20">
            <h2 className="text-3xl font-black uppercase tracking-widest text-center mb-10 italic">Related Stories</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {relatedPosts.map((relatedPost) => (
                    <Link href={`/blog/${relatedPost.slug}`} key={relatedPost.id} className="group">
                        <Card className="h-full overflow-hidden transition-all hover:shadow-2xl border-2 hover:border-black/10 flex flex-col py-0">
                            <div className="aspect-[3/4] relative overflow-hidden bg-muted">
                                {relatedPost.image_url ? (
                                    <Image
                                        src={relatedPost.image_url}
                                        alt={relatedPost.title}
                                        fill
                                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-muted-foreground uppercase tracking-widest text-xs font-bold">
                                        VYBN / No Image
                                    </div>
                                )}
                            </div>
                            <CardHeader className="pb-2">
                                <div className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                    <span className="w-10 h-px bg-muted-foreground/30"></span>
                                    {format(new Date(relatedPost.created_at), 'MMM d, yyyy')}
                                </div>
                                <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors text-lg font-bold uppercase tracking-tight">
                                    {relatedPost.title}
                                </CardTitle>
                            </CardHeader>
                            <CardFooter className="pt-0 pb-6 mt-auto">
                                <Button variant="link" className="px-0 text-black font-black uppercase tracking-widest text-[10px] h-auto hover:no-underline flex items-center gap-2 group/btn">
                                    Read Story 
                                    <span className="transition-transform group-hover/btn:translate-x-1">→</span>
                                </Button>
                            </CardFooter>
                        </Card>
                    </Link>
                ))}
            </div>
        </section>
      )}

      <CommentsSection postId={post.id} />
    </article>
  )
}
