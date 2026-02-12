import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'

export const metadata = {
  title: 'Blog | VYBN Fashion',
  description: 'Latest news, trends, and stories from VYBN Fashion.',
}

export default async function BlogPage() {
  const supabase = await createClient()

  const { data: posts } = await supabase
    .from('posts')
    .select('id, title, slug, content, image_url, created_at, author_id')
    .eq('published', true)
    .order('created_at', { ascending: false })

  return (
    <div className="container py-12 max-w-6xl mx-auto px-4 md:px-6 mt-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-widest mb-4">VYBN Stories</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
          Discover the latest trends, styling tips, and stories from our community.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {posts?.map((post) => (
          <Link href={`/blog/${post.slug}`} key={post.id} className="group">
            <Card className="h-full overflow-hidden transition-all flex flex-col py-0">
              <div className="aspect-3/4 relative overflow-hidden bg-muted">
                {post.image_url ? (
                  <Image
                    src={post.image_url}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground uppercase tracking-widest text-xs font-bold">
                    VYBN / No Image
                  </div>
                )}
              </div>
              <CardHeader className="">
                <div className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                  <span className="w-10 h-px bg-muted-foreground/30"></span>
                  {format(new Date(post.created_at), 'MMM d, yyyy')}
                </div>
                <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors text-xl font-bold uppercase tracking-tight">
                  {post.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                  {post.content?.replace(/[#*`_\[\]]/g, '').slice(0, 150)}...
                </p>
                <Button variant="link" className="px-0 text-black font-black uppercase tracking-widest text-[10px] h-auto hover:no-underline flex items-center gap-2 group/btn">
                  Read Story
                  <span className="transition-transform group-hover/btn:translate-x-1">→</span>
                </Button>
              </CardContent>
            </Card>
          </Link>
        ))}
        {(!posts || posts.length === 0) && (
          <div className="col-span-full text-center py-20 text-muted-foreground italic uppercase tracking-widest border-2 border-dashed rounded-xl">
            No stories yet. We're crafting something special.
          </div>
        )}
      </div>
    </div>
  )
}
