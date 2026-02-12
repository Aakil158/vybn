import { PostForm } from '@/components/admin/cms/post-form'

export default function NewPostPage() {
  return (
    <div className="container p-8 max-w-6xl mx-auto">
       <PostForm redirectPath="/blogger" />
    </div>
  )
}
