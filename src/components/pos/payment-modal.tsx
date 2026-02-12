"use client"

import { useState } from 'react'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { CreditCard, Banknote, Split } from 'lucide-react'

interface PaymentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  totalAmount: number
  onComplete: (method: string) => void
}

export function PaymentModal({ open, onOpenChange, totalAmount, onComplete }: PaymentModalProps) {
  const [amountTenured, setAmountTenured] = useState('')
  const [splitCash, setSplitCash] = useState('')
  const [splitCard, setSplitCard] = useState('')

  const change = Math.max(0, Number(amountTenured) - totalAmount)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
          <div className="text-center py-4">
            <span className="text-muted-foreground text-sm">Total to Pay</span>
            <div className="text-4xl font-black">₹{totalAmount.toLocaleString('en-IN')}</div>
          </div>
        </DialogHeader>
        
        <Tabs defaultValue="cash" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="cash"><Banknote className="h-4 w-4 mr-2" /> Cash</TabsTrigger>
            <TabsTrigger value="card"><CreditCard className="h-4 w-4 mr-2" /> Card/UPI</TabsTrigger>
            <TabsTrigger value="split"><Split className="h-4 w-4 mr-2" /> Split</TabsTrigger>
          </TabsList>

          <TabsContent value="cash" className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Amount Received</Label>
              <Input 
                type="number" 
                value={amountTenured} 
                onChange={(e) => setAmountTenured(e.target.value)}
                autoFocus
                className="text-lg"
              />
            </div>
            {Number(amountTenured) >= totalAmount && (
              <div className="bg-green-100 p-4 rounded-md text-center">
                <span className="text-sm text-green-800">Change to Return</span>
                <div className="text-2xl font-bold text-green-700">₹{change.toLocaleString('en-IN')}</div>
              </div>
            )}
            <Button 
              className="w-full" 
              size="lg" 
              disabled={Number(amountTenured) < totalAmount}
              onClick={() => onComplete('cash')}
            >
              Confirm Cash Payment
            </Button>
          </TabsContent>

          <TabsContent value="card" className="space-y-4 py-4">
            <div className="bg-secondary/20 p-6 rounded-md text-center space-y-2">
              <p className="text-sm">Ask customer to scan QR or swipe card</p>
              <div className="animate-pulse h-12 w-12 bg-primary/20 rounded-full mx-auto flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-primary" />
              </div>
              <p className="text-xs text-muted-foreground">Waiting for terminal...</p>
            </div>
            <Button className="w-full" size="lg" onClick={() => onComplete('card')}>
              Mark as Paid (Manual)
            </Button>
          </TabsContent>

          <TabsContent value="split" className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Cash Amount</Label>
                <Input value={splitCash} onChange={(e) => setSplitCash(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Card Amount</Label>
                <Input value={splitCard} onChange={(e) => setSplitCard(e.target.value)} />
              </div>
            </div>
            <div className="flex justify-between text-sm px-1">
              <span>Total Entered:</span>
              <span className={Number(splitCash) + Number(splitCard) === totalAmount ? "text-green-600 font-bold" : "text-destructive"}>
                ₹{(Number(splitCash) + Number(splitCard)).toLocaleString()}
              </span>
            </div>
            <Button 
              className="w-full" 
              size="lg"
              disabled={Number(splitCash) + Number(splitCard) !== totalAmount}
              onClick={() => onComplete('split')}
            >
              Confirm Split Payment
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
