'use client'

import { useState, useTransition } from 'react'
import { Pencil, Save, X, Plus, Trash2, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { updateCoworking } from '@/app/coworking/actions'
import { RegisterDialog } from '@/components/coworking/register-dialog'
import type { CoworkingContent } from '@/lib/coworking'
import { Band } from '@/components/page-hero'

export function CoworkingClient({
  content: initial,
  isAdmin,
}: {
  content: CoworkingContent
  isAdmin: boolean
}) {
  const [content, setContent] = useState(initial)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(initial)
  const [isPending, startTransition] = useTransition()

  function startEdit() {
    setDraft(content)
    setEditing(true)
  }

  function cancelEdit() {
    setDraft(content)
    setEditing(false)
  }

  function save() {
    startTransition(async () => {
      const result = await updateCoworking(draft)
      if (result?.error) {
        toast.error(result.error)
        return
      }
      setContent(draft)
      setEditing(false)
      toast.success('Coworking info updated')
    })
  }

  function setField<K extends keyof CoworkingContent>(key: K, value: CoworkingContent[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  function setAmenity(i: number, value: string) {
    const next = [...draft.amenities]
    next[i] = value
    setField('amenities', next)
  }

  function setFaqField(i: number, field: 'q' | 'a', value: string) {
    const next = draft.faq.map((item, idx) => idx === i ? { ...item, [field]: value } : item)
    setField('faq', next)
  }

  const d = editing ? draft : content

  return (
    <div className="flex flex-col">
      {isAdmin && (
        <div className="mb-6 flex justify-end gap-2">
          {editing ? (
            <>
              <Button variant="outline" size="sm" onClick={cancelEdit} disabled={isPending}>
                <X className="size-4" /> Cancel
              </Button>
              <Button size="sm" onClick={save} disabled={isPending}>
                <Save className="size-4" /> {isPending ? 'Saving…' : 'Save'}
              </Button>
            </>
          ) : (
            <Button variant="outline" size="sm" onClick={startEdit}>
              <Pencil className="size-4" /> Edit
            </Button>
          )}
        </div>
      )}

      {/* Hours */}
      <Band title="Hours">
        {editing ? (
          <div className="flex flex-col gap-2">
            <Input value={draft.hoursWeekdays} onChange={(e) => setField('hoursWeekdays', e.target.value)} />
            <Input value={draft.hoursNote} onChange={(e) => setField('hoursNote', e.target.value)} />
          </div>
        ) : (
          <>
            <p className="font-heading text-[clamp(1.5rem,1.2vw+1rem,2rem)] leading-tight tabular-nums">{d.hoursWeekdays}</p>
            <p className="mt-4 max-w-[60ch] text-[0.9375rem] leading-relaxed text-(--color-ink-2)">{d.hoursNote}</p>
          </>
        )}
      </Band>

      {/* How to Join */}
      <Band title="How to join">
        {editing ? (
          <div className="flex flex-col gap-2">
            <Input value={draft.joinIntro} onChange={(e) => setField('joinIntro', e.target.value)} />
            <Input value={draft.joinNote} onChange={(e) => setField('joinNote', e.target.value)} />
          </div>
        ) : (
          <>
            <p className="max-w-[60ch] text-lg leading-relaxed text-(--color-ink-2)">{d.joinIntro}</p>
            <RegisterDialog />
            <p className="mt-4 max-w-[60ch] text-sm text-muted-foreground">{d.joinNote}</p>
          </>
        )}
      </Band>

      {/* Amenities */}
      <Band title="What's available">
        {editing ? (
          <div className="flex flex-col gap-2">
            {draft.amenities.map((item, i) => (
              <div key={i} className="flex gap-2">
                <Input value={item} onChange={(e) => setAmenity(i, e.target.value)} />
                <Button variant="ghost" size="icon" onClick={() => setField('amenities', draft.amenities.filter((_, j) => j !== i))}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" className="mt-1 self-start" onClick={() => setField('amenities', [...draft.amenities, ''])}>
              <Plus className="size-4" /> Add item
            </Button>
          </div>
        ) : (
          <ul className="grid border-b border-border sm:grid-cols-2 sm:gap-x-10">
            {d.amenities.map((item) => (
              <li key={item} className="border-t border-border py-3.5 text-[0.9375rem] text-foreground">
                {item}
              </li>
            ))}
          </ul>
        )}
      </Band>

      {/* Who is this for */}
      <Band title="Who is this for?">
        {editing ? (
          <Input value={draft.whoIntro} onChange={(e) => setField('whoIntro', e.target.value)} />
        ) : (
          <p className="max-w-[60ch] text-lg leading-relaxed text-(--color-ink-2)">{d.whoIntro}</p>
        )}
      </Band>

      {/* FAQ */}
      <Band title="FAQ">
        {editing ? (
          <div className="flex flex-col gap-4">
            {draft.faq.map((item, i) => (
              <div key={i} className="flex flex-col gap-2 rounded-lg border border-border p-3">
                <Input placeholder="Question" value={item.q} onChange={(e) => setFaqField(i, 'q', e.target.value)} />
                <Input placeholder="Answer" value={item.a} onChange={(e) => setFaqField(i, 'a', e.target.value)} />
                <Button variant="ghost" size="sm" className="self-end text-destructive" onClick={() => setField('faq', draft.faq.filter((_, j) => j !== i))}>
                  <Trash2 className="size-4" /> Remove
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" className="self-start" onClick={() => setField('faq', [...draft.faq, { q: '', a: '' }])}>
              <Plus className="size-4" /> Add FAQ
            </Button>
          </div>
        ) : (
          <div className="border-b border-border">
            {d.faq.map(({ q, a }) => (
              <details
                key={q}
                className="group border-t border-border [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-medium transition-colors hover:text-primary">
                  {q}
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-[62ch] pb-5 text-[0.9375rem] leading-relaxed text-(--color-ink-2)">{a}</p>
              </details>
            ))}
          </div>
        )}
      </Band>
    </div>
  )
}
