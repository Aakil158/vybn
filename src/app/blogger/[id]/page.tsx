import { createClient } from '@/utils/supabase/server'
import { PostForm } from '@/components/admin/cms/post-form'
import { notFound } from 'next/navigation'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditPostPage({ params }: Props) {
  const supabase = await createClient()
  const { id } = await params

  const { data: post } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single()

  if (!post) notFound()

  return (
    <div className="container p-8 max-w-6xl mx-auto">
       <PostForm initialData={post} redirectPath="/blogger" />
    </div>
  )
}
