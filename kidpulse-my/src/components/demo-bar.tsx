'use client'

import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAppState } from '@/hooks/use-app-state'
import { store } from '@/lib/store/browser-store'

const TIMES = [
  { value: 'real', label: 'Real time' },
  ...['08:30', '17:55', '18:10', '18:40'].map((t) => ({ value: t, label: t })),
]

export function DemoBar() {
  const state = useAppState()
  const [confirming, setConfirming] = useState(false)

  return (
    <div role="region" aria-label="Demo mode" className="bg-brand-deep text-white print:hidden">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2">
        <p className="mr-auto text-xs font-medium sm:text-sm">
          <strong className="font-bold">Demo mode.</strong> Fictional data, saved in this browser only.
        </p>
        <Select
          items={TIMES}
          value={state?.clockOverride ?? 'real'}
          onValueChange={(value) =>
            store.update((s) => ({ ...s, clockOverride: value === 'real' ? null : (value as string) }))}
        >
          <SelectTrigger aria-label="Simulated time" className="min-w-32 border-white/30 bg-white/10 text-white [&_svg]:text-white!">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {TIMES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button variant="ghost" className="text-white hover:bg-white/15 hover:text-white" onClick={() => setConfirming(true)}>
          <RotateCcw aria-hidden /> Reset demo data
        </Button>
      </div>
      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset demo data?</DialogTitle>
            <DialogDescription>Every change made in this browser is replaced with fresh sample data.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirming(false)}>Cancel</Button>
            <Button onClick={() => { store.reset(); setConfirming(false) }}>Reset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
