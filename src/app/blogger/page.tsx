import { BlogManager } from '@/components/admin/cms/blog-manager'

export default function BloggerPage() {
  return (
    <div className="container p-8 max-w-6xl mx-auto">
       <h1 className="text-3xl font-black uppercase tracking-widest mb-8">Blogger Dashboard</h1>
       <BlogManager redirectPath="/blogger" />
    </div>
  )
}
