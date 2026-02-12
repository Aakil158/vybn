import { createClient } from "@/utils/supabase/server"
import { getCategories } from "@/lib/services/products"
import { POSInterface } from "@/components/admin/pos/pos-interface"
import { redirect } from "next/navigation"

export default async function POSPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const categories = await getCategories()

  const { data: seller } = await supabase
    .from('sellers')
    .select('id')
    .eq('user_id', user.id)
    .single()

  return (
    <div className="h-full">
      <POSInterface
        initialCategories={categories}
        currentUserId={user.id}
        sellerId={seller?.id}
      />
    </div>
  )
}
