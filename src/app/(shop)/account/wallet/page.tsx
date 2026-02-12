"use client"

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Wallet, ArrowUpRight, ArrowDownLeft, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import Link from 'next/link'

interface Transaction {
  id: string
  type: 'credit' | 'debit'
  amount: number
  description?: string
  reference_type?: string
  created_at: string
}

export default function WalletPage() {
  const [balance, setBalance] = useState(0)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const router = useRouter()
  const supabase = createClient()

  const fetchData = useCallback(async (userId: string) => {
    // Get balance
    const { data: user } = await supabase
      .from('users')
      .select('wallet_balance')
      .eq('id', userId)
      .single()
    
    setBalance(user?.wallet_balance || 0)

    // Get transactions
    let query = supabase
      .from('wallet_transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50)
    
    if (filter !== 'all') {
      query = query.eq('type', filter)
    }

    const { data: txData } = await query
    setTransactions(txData || [])
    setLoading(false)
  }, [supabase, filter])

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login?redirect=/account/wallet')
        return
      }
      fetchData(user.id)
    }
    init()
  }, [supabase, router, filter, fetchData])

  const totalCredits = transactions.filter(t => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0)
  const totalDebits = transactions.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0)

  if (loading) {
    return (
      <div className="container px-4 py-12 max-w-3xl">
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-secondary rounded w-48" />
          <div className="h-32 bg-secondary rounded" />
          <div className="h-64 bg-secondary rounded" />
        </div>
      </div>
    )
  }

  return (
    <div className="container px-4 py-8 md:py-12 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl md:text-3xl font-black uppercase tracking-widest">My Wallet</h1>
        <Link href="/account">
          <Button variant="outline" size="sm">← Back to Account</Button>
        </Link>
      </div>

      {/* Balance Card */}
      <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 mb-8">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Available Balance</p>
              <p className="text-4xl font-black">₹{balance.toLocaleString('en-IN')}</p>
            </div>
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
              <Wallet className="h-8 w-8 text-primary" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-primary/20">
            <div className="flex items-center gap-2">
              <ArrowUpRight className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-xs text-muted-foreground">Total Credits</p>
                <p className="font-bold text-green-600">₹{totalCredits.toLocaleString('en-IN')}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ArrowDownLeft className="h-4 w-4 text-red-600" />
              <div>
                <p className="text-xs text-muted-foreground">Total Debits</p>
                <p className="font-bold text-red-600">₹{totalDebits.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>Your wallet activity</CardDescription>
          </div>
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="credit">Credits</TabsTrigger>
              <TabsTrigger value="debit">Debits</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
              <Wallet className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No transactions yet</p>
              <p className="text-sm mt-1">Complete orders or refer friends to earn wallet credits!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-secondary/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      tx.type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {tx.type === 'credit' ? (
                        <ArrowUpRight className="h-5 w-5 text-green-600" />
                      ) : (
                        <ArrowDownLeft className="h-5 w-5 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{tx.description || 'Wallet transaction'}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(tx.created_at), 'dd MMM yyyy, hh:mm a')}
                      </p>
                    </div>
                  </div>
                  <div className={`font-bold ${tx.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                    {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info */}
      <Card className="mt-6">
        <CardContent className="pt-6">
          <h3 className="font-bold mb-2">💡 How to earn wallet credits</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• <strong>Refer friends</strong> - Earn ₹100 when they make their first purchase</li>
            <li>• <strong>Returns</strong> - Refunds can be credited to your wallet for faster processing</li>
            <li>• <strong>Promotions</strong> - Special cashback offers on select products</li>
          </ul>
          <div className="mt-4">
            <Link href="/account/referrals">
              <Button variant="outline" size="sm">View Referral Program →</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
