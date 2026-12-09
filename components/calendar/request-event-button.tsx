'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { RequestEventDialog } from './request-event-dialog'

export function RequestEventButton({ className }: { className?: string } = {}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className={cn('bg-primary hover:bg-primary/90 text-primary-foreground', className)}
        size="sm"
      >
        Request an event
      </Button>
      <RequestEventDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
