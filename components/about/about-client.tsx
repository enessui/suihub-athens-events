'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight, CalendarDays, MapPin, Pencil, Save, X, Plus, Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { AnimatedTimeline } from '@/components/animated-timeline'
import { CountUp } from '@/components/count-up'
import { updateAbout } from '@/app/about/actions'
import { youtubeEmbed, type AboutContent } from '@/lib/about'

// Dusk controls: one Sui blue pill and a ghost pill beside it.
const PILL =
  'inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-[0.9375rem] font-semibold transition-[color,background-color,transform] active:translate-y-px aria-disabled:pointer-events-none aria-disabled:opacity-50'
const PILL_PRIMARY = `${PILL} bg-primary text-primary-foreground shadow-[inset_0_1px_0_color-mix(in_oklab,var(--color-light)_35%,transparent)] hover:bg-(--color-signal-hi)`
const PILL_GHOST = `${PILL} bg-foreground/[0.06] text-foreground hover:bg-foreground/10`

// Render the hero title with the word "Athens" given an animated shimmer.
function renderHeroTitle(title: string) {
  const idx = title.toLowerCase().indexOf('athens')
  if (idx === -1) return title
  return (
    <>
      {title.slice(0, idx)}
      <span className="athens-shimmer">{title.slice(idx, idx + 6)}</span>
      {title.slice(idx + 6)}
    </>
  )
}

export function AboutClient({
  content: initial,
  isAdmin,
  memberCount,
}: {
  content: AboutContent
  isAdmin: boolean
  memberCount: number
}) {
  const [content, setContent] = useState(initial)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(initial)
  const [isPending, startTransition] = useTransition()

  const d = editing ? draft : content

  function set<K extends keyof AboutContent>(key: K, value: AboutContent[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  function save() {
    startTransition(async () => {
      const result = await updateAbout(draft)
      if (result?.error) {
        toast.error(result.error)
        return
      }
      setContent(draft)
      setEditing(false)
      toast.success('Main page updated')
    })
  }

  return (
    <div>
      {/* Admin toolbar */}
      {isAdmin && (
        <div className="mx-auto flex max-w-6xl justify-end gap-2 px-4 pt-4 md:px-6">
          {editing ? (
            <>
              <Button variant="outline" size="sm" onClick={() => { setDraft(content); setEditing(false) }} disabled={isPending}>
                <X className="size-4" /> Cancel
              </Button>
              <Button size="sm" onClick={save} disabled={isPending}>
                <Save className="size-4" /> {isPending ? 'Saving…' : 'Save'}
              </Button>
            </>
          ) : (
            <Button variant="outline" size="sm" onClick={() => { setDraft(content); setEditing(true) }}>
              <Pencil className="size-4" /> Edit page
            </Button>
          )}
        </div>
      )}

      {/* Hero: the rooftop at dusk on opening night, the record so far in glass */}
      <section className="relative isolate overflow-hidden">
        <div aria-hidden className="absolute inset-0 -z-10">
          <Image
            src="/hub/hub-rooftop.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="dusk-drift object-cover object-[62%_40%] saturate-[0.85]"
          />
          {/* slate behind the words, the photograph left clear on the right */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-paper)_0%,color-mix(in_oklab,var(--color-paper)_88%,transparent)_38%,color-mix(in_oklab,var(--color-paper)_35%,transparent)_68%,transparent_100%)] max-lg:bg-[linear-gradient(0deg,var(--color-paper)_0%,color-mix(in_oklab,var(--color-paper)_90%,transparent)_55%,color-mix(in_oklab,var(--color-paper)_55%,transparent)_100%)]" />
          <div className="absolute inset-x-0 -bottom-1 h-40 bg-linear-to-t from-background from-[4px] to-transparent" />
        </div>

        <div className="mx-auto grid min-h-[min(46rem,calc(100svh-4.5rem))] max-w-6xl items-center gap-12 px-4 py-16 md:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:py-20">
          <div className="min-w-0">
            {editing ? (
              <>
                <Textarea className="text-2xl font-bold" rows={2} value={draft.heroTitle} onChange={(e) => set('heroTitle', e.target.value)} />
                <Textarea className="mt-3" rows={4} value={draft.heroIntro} onChange={(e) => set('heroIntro', e.target.value)} />
              </>
            ) : (
              <>
                <h1 className="max-w-[14ch] text-[clamp(2.75rem,4.6vw+1rem,4.75rem)] leading-[1.03]">
                  {renderHeroTitle(d.heroTitle)}
                </h1>
                <p className="mt-6 max-w-[46ch] text-pretty text-lg leading-relaxed text-(--color-ink-2)">{d.heroIntro}</p>
              </>
            )}
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/events" className={PILL_PRIMARY}>
                <CalendarDays className="size-4" />
                See what&apos;s on
              </Link>
              <Link href="/coworking" className={PILL_GHOST}>
                Visit the space
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          {/* The journey so far, counted up on every load */}
          <div className="dusk-glass min-w-0 p-2 sm:p-3">
            <p className="px-4 pb-3 pt-3 text-base font-bold text-primary">SuiHub Athens Journey</p>
            <ul>
              {d.stats.map((s, i) => (
                <li key={i} className="flex items-baseline justify-between gap-6 border-t border-foreground/[0.07] px-4 py-4">
                  {editing ? (
                    <div className="flex w-full items-start gap-2">
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <Input className="text-lg font-bold" aria-label="Figure" value={draft.stats[i]?.value ?? ''} onChange={(e) => set('stats', draft.stats.map((x, j) => j === i ? { ...x, value: e.target.value } : x))} />
                        <Input className="text-xs" aria-label="Label" value={draft.stats[i]?.label ?? ''} onChange={(e) => set('stats', draft.stats.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} />
                      </div>
                      <Button variant="ghost" size="icon" aria-label="Remove this figure" onClick={() => set('stats', draft.stats.filter((_, j) => j !== i))}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <span className="text-[0.9375rem] text-(--color-ink-2)">{s.label}</span>
                      <CountUp value={s.value} className="font-heading text-[clamp(1.75rem,2vw+1rem,2.5rem)] leading-none tabular-nums text-foreground" />
                    </>
                  )}
                </li>
              ))}
            </ul>
            {editing && (
              <Button variant="ghost" size="sm" className="mx-4 mb-2 mt-1" onClick={() => set('stats', [...draft.stats, { value: '', label: '' }])}>
                <Plus className="size-4" /> Add a figure
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* How we got here: the record as a ruled list, the film beside it */}
      <section className="mx-auto mt-16 max-w-6xl px-4 md:mt-24 md:px-6">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div className="min-w-0">
            <h2 className="text-[clamp(2rem,2.5vw+1rem,3rem)] leading-[1.05]">How we got here</h2>
            {editing ? (
              <div className="mt-6 flex flex-col gap-3">
                {draft.timeline.map((t, i) => (
                  <div key={i} className="flex flex-col gap-2 rounded-lg border border-border p-3">
                    <Input value={t.date} onChange={(e) => set('timeline', draft.timeline.map((x, j) => j === i ? { ...x, date: e.target.value } : x))} placeholder="Date" />
                    <Textarea rows={2} value={t.text} onChange={(e) => set('timeline', draft.timeline.map((x, j) => j === i ? { ...x, text: e.target.value } : x))} placeholder="What happened" />
                    <Button variant="ghost" size="sm" className="self-end text-destructive" onClick={() => set('timeline', draft.timeline.filter((_, j) => j !== i))}>
                      <Trash2 className="size-4" /> Remove
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" className="self-start" onClick={() => set('timeline', [...draft.timeline, { date: '', text: '' }])}>
                  <Plus className="size-4" /> Add milestone
                </Button>
              </div>
            ) : (
              <AnimatedTimeline items={d.timeline} />
            )}
          </div>

          <div className="min-w-0 lg:sticky lg:top-8">
            <div className="overflow-hidden rounded-[var(--radius-card)] bg-(--color-shade) shadow-[var(--glass-hi),var(--shadow-card)]">
              {editing && (
                <div className="p-3">
                  <Input placeholder="YouTube URL or video id" value={draft.videoUrl} onChange={(e) => set('videoUrl', e.target.value)} />
                </div>
              )}
              <div className="aspect-video w-full">
                <iframe
                  className="h-full w-full"
                  src={youtubeEmbed(d.videoUrl)}
                  title="SuiHub Athens"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </div>
            <Link href="/gallery" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-(--color-signal-hi)">
              See more in the gallery
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Come by: the map, with the invitation set in glass over it */}
      <section className="mx-auto mt-24 max-w-6xl px-4 md:mt-32 md:px-6">
        <div className="relative isolate overflow-hidden rounded-[var(--radius-card)] border border-border">
          <iframe
            title="SuiHub Athens location"
            src="https://www.google.com/maps?q=SuiHub%20Athens&output=embed"
            width="100%"
            height="100%"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-[22rem] w-full dusk-map md:h-[32rem]"
          />
          <div className="dusk-glass relative m-3 bg-(--color-paper-2)/80 p-6 md:absolute md:bottom-6 md:left-6 md:m-0 md:max-w-md md:p-8">
            <h2 className="flex items-center gap-2.5 text-[clamp(1.75rem,1.5vw+1rem,2.25rem)] leading-tight">
              <MapPin className="size-6 shrink-0 text-primary" />
              Come by
            </h2>
            {editing ? (
              <Textarea className="mt-3" rows={3} value={draft.locationIntro} onChange={(e) => set('locationIntro', e.target.value)} />
            ) : (
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-(--color-ink-2)">{d.locationIntro}</p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/coworking" className={PILL_PRIMARY}>
                Plan your visit
              </Link>
              <a href="https://maps.google.com/?q=SuiHub+Athens" target="_blank" rel="noopener noreferrer" className={PILL_GHOST}>
                <MapPin className="size-4" />
                Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
