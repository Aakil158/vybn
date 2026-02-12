import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { CheckoutFlow } from '@/components/checkout/checkout-flow'
import { getSettings } from '@/lib/services/settings'

export default async function CheckoutPage() {
  const supabase = await createClient()
  const [ { data: { user } }, settings ] = await Promise.all([
    supabase.auth.getUser(),
    getSettings()
  ])

  if (!user) {
    redirect('/login?next=/checkout')
  }

  return (
    <div className="container px-4 md:px-6 py-10">
      <h1 className="text-3xl font-black uppercase tracking-widest mb-8">Checkout</h1>
      
      <CheckoutFlow 
        userId={user.id} 
        userEmail={user.email} 
        userName={user.user_metadata?.full_name}
        userPhone={user.phone}
        settings={settings}
      />
    </div>
  )
}
