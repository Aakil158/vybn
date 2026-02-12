'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import { Clock, DollarSign, LogOut, Play, AlertTriangle } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

interface ShiftData {
  id: string
  user_id: string
  branch_id: string
  opening_cash: number
  closing_cash?: number
  started_at: string
  ended_at?: string
  status: 'active' | 'closed'
  notes?: string
  total_sales?: number
}

interface ShiftManagerProps {
  branchId: string
}

export function ShiftManager({ branchId }: ShiftManagerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeShift, setActiveShift] = useState<ShiftData | null>(null)
  const [loading, setLoading] = useState(false)
  const [openingCash, setOpeningCash] = useState('')
  const [closingCash, setClosingCash] = useState('')
  const [notes, setNotes] = useState('')
  const supabase = createClient()

  useEffect(() => {
    checkActiveShift()
  }, [])

  const checkActiveShift = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('pos_shifts')
      .select('*')
      .eq('user_id', user.id)
      .eq('branch_id', branchId)
      .eq('status', 'active')
      .single()

    if (data) {
      setActiveShift(data)
    }
  }

  const startShift = async () => {
    if (!openingCash) return
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('pos_shifts')
      .insert({
        user_id: user.id,
        branch_id: branchId,
        opening_cash: parseFloat(openingCash),
        started_at: new Date().toISOString(),
        status: 'active'
      })
      .select()
      .single()

    if (!error && data) {
      setActiveShift(data)
      setOpeningCash('')
      setIsOpen(false)
    }
    setLoading(false)
  }

  const endShift = async () => {
    if (!activeShift || !closingCash) return
    setLoading(true)

    const { error } = await supabase
      .from('pos_shifts')
      .update({
        closing_cash: parseFloat(closingCash),
        ended_at: new Date().toISOString(),
        status: 'closed',
        notes: notes || null
      })
      .eq('id', activeShift.id)

    if (!error) {
      setActiveShift(null)
      setClosingCash('')
      setNotes('')
      setIsOpen(false)
    }
    setLoading(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant={activeShift ? 'default' : 'destructive'} className="gap-2">
          <Clock className="h-4 w-4" />
          {activeShift ? 'Shift Active' : 'Start Shift'}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            {activeShift ? 'Active Shift' : 'Start New Shift'}
          </DialogTitle>
          <DialogDescription>
            {activeShift
              ? `Started ${format(new Date(activeShift.started_at), 'MMM d, yyyy h:mm a')}`
              : 'Enter the opening cash amount to begin your shift.'
            }
          </DialogDescription>
        </DialogHeader>

        {activeShift ? (
          // End Shift Form
          <div className="space-y-4 pt-4">
            <div className="p-4 bg-secondary/30 rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Opening Cash</span>
                <span className="font-medium">₹{activeShift.opening_cash.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Duration</span>
                <span className="font-medium">
                  {Math.round((Date.now() - new Date(activeShift.started_at).getTime()) / (1000 * 60 * 60))}h
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="closingCash">Closing Cash *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="closingCash"
                  type="number"
                  placeholder="0.00"
                  value={closingCash}
                  onChange={(e) => setClosingCash(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Input
                id="notes"
                placeholder="Any discrepancies or notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {closingCash && (
              <div className={cn(
                "p-3 rounded-lg text-sm flex gap-2",
                (parseFloat(closingCash) - (activeShift.opening_cash + (activeShift.total_sales || 0))) !== 0
                  ? "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200"
                  : "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200"
              )}>
                <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>
                  Cash difference: ₹{(parseFloat(closingCash) - (activeShift.opening_cash + (activeShift.total_sales || 0))).toLocaleString('en-IN')}
                  <br />
                  <span className="text-xs opacity-80">(Expected: ₹{(activeShift.opening_cash + (activeShift.total_sales || 0)).toLocaleString('en-IN')})</span>
                </span>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button
                onClick={endShift}
                disabled={loading || !closingCash}
                variant="destructive"
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                End Shift
              </Button>
            </DialogFooter>
          </div>
        ) : (
          // Start Shift Form
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="openingCash">Opening Cash *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="openingCash"
                  type="number"
                  placeholder="0.00"
                  value={openingCash}
                  onChange={(e) => setOpeningCash(e.target.value)}
                  className="pl-10"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Count the cash in the drawer before starting
              </p>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button
                onClick={startShift}
                disabled={loading || !openingCash}
                className="gap-2"
              >
                <Play className="h-4 w-4" />
                Start Shift
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
