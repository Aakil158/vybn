import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/cms/post-form";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: post } = await supabase
    .from("posts")
    .select("*")
    .eq("id", id)
    .single();

  if (!post) {
    notFound();
  }

  return (
    <div className="container p-8 max-w-6xl mx-auto">
      <PostForm initialData={post} />
    </div>
  );
}
