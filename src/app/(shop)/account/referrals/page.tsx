"use client"

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Users, Copy, Share2, Gift, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { format } from 'date-fns'
import Link from 'next/link'

interface Referral {
  id: string
  status: string
  referrer_reward?: number
  completed_at?: string
  created_at: string
  referred_user?: {
    full_name: string
    created_at: string
  }
}

export default function ReferralsPage() {
  const [referralCode, setReferralCode] = useState('')
  const [referrals, setReferrals] = useState<Referral[]>([])
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, earned: 0 })
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  const fetchData = useCallback(async (userId: string) => {
    // Get user's referral code
    const { data: user } = await supabase
      .from('users')
      .select('referral_code')
      .eq('id', userId)
      .single()
    
    setReferralCode(user?.referral_code || '')

    // Get referrals
    const { data: referralsData } = await supabase
      .from('referrals')
      .select('id, status, referrer_reward, completed_at, created_at, referred_id')
      .eq('referrer_id', userId)
      .order('created_at', { ascending: false })

    // Get referred user details separately
    const refsWithUsers = await Promise.all(
      (referralsData || []).map(async (ref) => {
        const { data: refUser } = await supabase
          .from('users')
          .select('full_name, created_at')
          .eq('id', ref.referred_id)
          .single()
        
        return {
          ...ref,
          referred_user: refUser || undefined
        } as Referral
      })
    )

    setReferrals(refsWithUsers)
    
    const completed = refsWithUsers.filter(r => r.status === 'completed')
    const pending = refsWithUsers.filter(r => r.status === 'pending')
    const earned = completed.reduce((sum, r) => sum + (r.referrer_reward || 0), 0)
    
    setStats({
      total: refsWithUsers.length,
      completed: completed.length,
      pending: pending.length,
      earned
    })
    
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login?redirect=/account/referrals')
        return
      }
      fetchData(user.id)
    }
    init()
  }, [supabase, router, fetchData])

  function copyCode() {
    navigator.clipboard.writeText(referralCode)
    toast.success('Referral code copied!')
  }

  function shareCode() {
    const text = `Use my referral code ${referralCode} to get ₹50 off your first order at VYBN! 🛍️`
    if (navigator.share) {
      navigator.share({ title: 'VYBN Referral', text })
    } else {
      navigator.clipboard.writeText(text)
      toast.success('Referral message copied!')
    }
  }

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
        <h1 className="text-2xl md:text-3xl font-black uppercase tracking-widest">Referral Program</h1>
        <Link href="/account">
          <Button variant="outline" size="sm">← Back to Account</Button>
        </Link>
      </div>

      {/* Referral Code Card */}
      <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 mb-8">
        <CardContent className="pt-6">
          <div className="text-center mb-6">
            <Gift className="h-12 w-12 mx-auto mb-3 text-primary" />
            <h2 className="text-xl font-bold mb-1">Invite Friends, Earn Rewards!</h2>
            <p className="text-muted-foreground text-sm">
              Give ₹50, Get ₹100 for each successful referral
            </p>
          </div>
          
          <div className="flex items-center gap-2 max-w-md mx-auto">
            <Input 
              value={referralCode} 
              readOnly 
              className="text-center text-lg font-mono font-bold bg-background"
            />
            <Button variant="outline" size="icon" onClick={copyCode}>
              <Copy className="h-4 w-4" />
            </Button>
            <Button onClick={shareCode}>
              <Share2 className="h-4 w-4 mr-2" /> Share
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-4 text-center">
            <Users className="h-6 w-6 mx-auto mb-1 text-muted-foreground" />
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs text-muted-foreground">Total Referrals</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <CheckCircle className="h-6 w-6 mx-auto mb-1 text-green-600" />
            <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <Clock className="h-6 w-6 mx-auto mb-1 text-yellow-600" />
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <TrendingUp className="h-6 w-6 mx-auto mb-1 text-primary" />
            <p className="text-2xl font-bold">₹{stats.earned}</p>
            <p className="text-xs text-muted-foreground">Total Earned</p>
          </CardContent>
        </Card>
      </div>

      {/* Referrals List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Referrals</CardTitle>
          <CardDescription>Friends who signed up using your code</CardDescription>
        </CardHeader>
        <CardContent>
          {referrals.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No referrals yet</p>
              <p className="text-sm mt-1">Share your code with friends to start earning!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {referrals.map((ref) => (
                <div key={ref.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold">
                      {ref.referred_user?.full_name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="font-medium">{ref.referred_user?.full_name || 'User'}</p>
                      <p className="text-xs text-muted-foreground">
                        Joined {format(new Date(ref.created_at), 'dd MMM yyyy')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {ref.status === 'completed' ? (
                      <>
                        <Badge className="bg-green-100 text-green-800">Completed</Badge>
                        <p className="text-sm font-bold text-green-600 mt-1">+₹{ref.referrer_reward}</p>
                      </>
                    ) : (
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Clock className="h-3 w-3 mr-1" /> Pending
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* How it works */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-primary">1</span>
              </div>
              <h4 className="font-medium mb-1">Share Your Code</h4>
              <p className="text-sm text-muted-foreground">Send your unique referral code to friends</p>
            </div>
            <div className="text-center p-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-primary">2</span>
              </div>
              <h4 className="font-medium mb-1">They Sign Up</h4>
              <p className="text-sm text-muted-foreground">Friend creates an account using your code</p>
            </div>
            <div className="text-center p-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <span className="text-xl font-bold text-primary">3</span>
              </div>
              <h4 className="font-medium mb-1">Both Get Rewarded</h4>
              <p className="text-sm text-muted-foreground">You get ₹100, they get ₹50 on first order</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
