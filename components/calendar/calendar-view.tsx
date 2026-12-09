'use client'

import { useMemo, useRef, useState, useTransition, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EventDialog } from './event-dialog'
import { EventFormDialog } from '@/components/admin/event-form-dialog'
import { RequestEventDialog } from './request-event-dialog'
import { deleteEvent } from '@/app/admin/actions'
import {
  categoryStyle,
  dayKey,
  eventDayKey,
  EVENT_CATEGORIES,
  formatEventTime,
  type EventRow,
} from '@/lib/events'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function buildCalendarDays(year: number, month: number): Date[] {
  const first = new Date(year, month, 1)
  const start = new Date(first)
  start.setDate(first.getDate() - first.getDay()) // back to Sunday
  const days: Date[] = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    days.push(d)
  }
  return days
}

// The 7 days (Sun–Sat) of the week containing `anchor`.
function buildWeekDays(anchor: Date): Date[] {
  const start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate())
  start.setDate(start.getDate() - start.getDay())
  const days: Date[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    days.push(d)
  }
  return days
}

export function CalendarView({ events, isAdmin }: { events: EventRow[], isAdmin?: boolean }) {
  const today = new Date()
  const [cursor, setCursor] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  )
  const [selected, setSelected] = useState<EventRow | null>(null)
  const [editing, setEditing] = useState<EventRow | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [newEventDate, setNewEventDate] = useState<string | undefined>(undefined)
  /** YYYY-MM-DD a visitor picked with a day's "+", which opens the request form on it. */
  const [requestDate, setRequestDate] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<EventRow | null>(null)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [view, setView] = useState<'month' | 'week'>('month')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', handler)
    return () => document.removeEventListener('fullscreenchange', handler)
  }, [])

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      sectionRef.current?.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }, [])

  function confirmDelete() {
    if (!deleting) return
    startTransition(async () => {
      const result = await deleteEvent(deleting.id)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Event deleted')
        setDeleting(null)
      }
    })
  }

  type DayEntry = { ev: EventRow; isStart: boolean; isEnd: boolean; multi: boolean }

  const eventsByDay = useMemo(() => {
    const map = new Map<string, DayEntry[]>()
    for (const ev of events) {
      const startKey = eventDayKey(ev.start_time)
      const endKey = ev.end_time ? eventDayKey(ev.end_time) : startKey
      const multi = endKey > startKey
      const start = new Date(`${startKey}T00:00:00`)
      const end = new Date(`${endKey}T00:00:00`)
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const key = dayKey(d)
        const list = map.get(key) ?? []
        list.push({ ev, isStart: key === startKey, isEnd: key === endKey, multi })
        map.set(key, list)
      }
    }
    for (const list of map.values()) {
      // Multi-day bars first so they line up across cells, then by start time
      list.sort(
        (a, b) =>
          Number(b.multi) - Number(a.multi) ||
          a.ev.start_time.localeCompare(b.ev.start_time),
      )
    }
    return map
  }, [events])

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const isWeek = view === 'week'
  const days = useMemo(
    () => (isWeek ? buildWeekDays(cursor) : buildCalendarDays(year, month)),
    [isWeek, cursor, year, month],
  )
  const todayKey = dayKey(today)

  // Admin: open "New event" on a day (10:00 by default).
  function addEventOn(key: string) {
    setEditing(null)
    setNewEventDate(`${key}T10:00`)
    setFormOpen(true)
  }

  // Header label + event count for the current view
  const periodLabel = isWeek
    ? (() => {
        const first = days[0]
        const last = days[6]
        const sameMonth = first.getMonth() === last.getMonth()
        const l = first.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        const r = last.toLocaleDateString('en-US', {
          month: sameMonth ? undefined : 'short',
          day: 'numeric',
          year: 'numeric',
        })
        return `${l} – ${r}`
      })()
    : cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const periodCount = isWeek
    ? (() => {
        const keys = new Set(days.map(dayKey))
        return events.filter((e) => keys.has(eventDayKey(e.start_time))).length
      })()
    : events.filter((e) =>
        eventDayKey(e.start_time).startsWith(`${year}-${String(month + 1).padStart(2, '0')}`),
      ).length

  function goPrev() {
    setCursor((c) =>
      isWeek
        ? new Date(c.getFullYear(), c.getMonth(), c.getDate() - 7)
        : new Date(c.getFullYear(), c.getMonth() - 1, 1),
    )
  }
  function goNext() {
    setCursor((c) =>
      isWeek
        ? new Date(c.getFullYear(), c.getMonth(), c.getDate() + 7)
        : new Date(c.getFullYear(), c.getMonth() + 1, 1),
    )
  }
  function goToday() {
    setCursor(
      isWeek
        ? new Date(today.getFullYear(), today.getMonth(), today.getDate())
        : new Date(today.getFullYear(), today.getMonth(), 1),
    )
  }

  return (
    <section
      ref={sectionRef}
      className={`flex flex-col gap-6 ${isFullscreen ? 'bg-background p-6 overflow-y-auto' : ''}`}
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="text-[clamp(2.5rem,3.5vw+1rem,4rem)] leading-[1.03]">
            {periodLabel}
          </h1>
          <p className="mt-3 text-base text-(--color-ink-2)">
            {periodCount === 0
              ? `No events scheduled this ${isWeek ? 'week' : 'month'} yet.`
              : `${periodCount} event${periodCount === 1 ? '' : 's'} happening this ${isWeek ? 'week' : 'month'}.`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Month / Week toggle */}
          <div role="group" aria-label="Calendar view" className="mr-2 flex h-10 items-stretch gap-4 border-b border-border">
            {(['month', 'week'] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`-mb-px flex items-center gap-2 border-b-2 text-[0.9375rem] font-medium transition-colors ${
                  view === v ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {view === v && <span aria-hidden className="size-1.5 rounded-full bg-primary" />}
                {v === 'month' ? 'Month' : 'Week'}
              </button>
            ))}
          </div>
          <Button
            variant="ghost"
            size="icon-lg"
            className="rounded-full bg-foreground/[0.06] hover:bg-foreground/10"
            aria-label={isWeek ? 'Previous week' : 'Previous month'}
            onClick={goPrev}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button variant="ghost" size="lg" className="rounded-full bg-foreground/[0.06] px-4 hover:bg-foreground/10" onClick={goToday}>
            Today
          </Button>
          <Button
            variant="ghost"
            size="icon-lg"
            className="rounded-full bg-foreground/[0.06] hover:bg-foreground/10"
            aria-label={isWeek ? 'Next week' : 'Next month'}
            onClick={goNext}
          >
            <ChevronRight className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-lg"
            className="rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-muted-foreground">Show</span>
        {EVENT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
            aria-pressed={activeCategory === cat}
            className={`inline-flex min-h-8 items-center rounded-full border px-3.5 text-[0.8125rem] font-medium transition-[opacity,box-shadow] ${categoryStyle(cat)} ${
              activeCategory && activeCategory !== cat
                ? 'opacity-30 hover:opacity-60'
                : activeCategory === cat
                  ? 'ring-2 ring-foreground/70 ring-offset-2 ring-offset-background'
                  : ''
            }`}
          >
            {cat}
          </button>
        ))}
        {activeCategory && (
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className="inline-flex min-h-8 items-center gap-1 rounded-full px-3 text-[0.8125rem] text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Clear filter
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-(--color-paper-2)/40">
        <div className="grid grid-cols-7 border-b border-border">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="px-2 py-3 text-center text-[0.8125rem] font-medium text-muted-foreground"
            >
              <span className="hidden sm:inline">{day}</span>
              <span className="sm:hidden">{day.charAt(0)}</span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day) => {
            const key = dayKey(day)
            const inMonth = isWeek || day.getMonth() === month
            const dayEvents = eventsByDay.get(key) ?? []
            const isToday = key === todayKey
            const isPast = key < todayKey
            const isWeekend = day.getDay() === 0 || day.getDay() === 6
            return (
              <div
                key={key}
                className={`group border-b border-r border-border p-1.5 last:border-r-0 [&:nth-child(7n)]:border-r-0 ${
                  isWeek ? 'min-h-64 sm:min-h-96' : 'min-h-28 sm:min-h-36'
                } ${
                  isPast && !isWeekend ? 'bg-foreground/[0.025]' : isWeekend ? 'bg-(--color-shade)/40' : inMonth ? 'bg-transparent' : 'bg-(--color-shade)/25'
                }`}
                style={isWeekend ? {
                  backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 6px, color-mix(in oklab, var(--color-light) 4%, transparent) 6px, color-mix(in oklab, var(--color-light) 4%, transparent) 7px)'
                } : undefined}
              >
                <div className="mb-1 flex items-center justify-between">
                  {isPast ? (
                    <span />
                  ) : (
                    <button
                      type="button"
                      onClick={() => (isAdmin ? addEventOn(key) : setRequestDate(key))}
                      aria-label={`${isAdmin ? 'Add an event' : 'Request an event'} on ${day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`}
                      title={isAdmin ? 'Add an event on this day' : 'Request an event on this day'}
                      className="flex size-6 items-center justify-center rounded-full text-muted-foreground/60 transition-colors hover:bg-primary hover:text-primary-foreground group-hover:text-primary focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:outline-none"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  )}
                  {isAdmin ? (
                    <button
                      type="button"
                      title="Add event"
                      onClick={() => addEventOn(key)}
                      className={`flex size-6 items-center justify-center rounded-full text-xs transition-colors hover:bg-primary hover:text-primary-foreground ${
                        isToday
                          ? 'bg-primary font-semibold text-primary-foreground'
                          : isPast || !inMonth
                            ? 'text-muted-foreground/60'
                            : isWeekend
                              ? 'text-muted-foreground'
                              : 'text-foreground'
                      }`}
                    >
                      {day.getDate()}
                    </button>
                  ) : (
                    <span
                      className={`flex size-6 items-center justify-center rounded-full text-xs ${
                        isToday
                          ? 'bg-primary font-semibold text-primary-foreground'
                          : isPast || !inMonth
                            ? 'text-muted-foreground/60'
                            : isWeekend
                              ? 'text-muted-foreground'
                              : 'text-foreground'
                      }`}
                    >
                      {day.getDate()}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  {/* Multi-day events as connected bars */}
                  {dayEvents
                    .filter((e) => e.multi)
                    .map(({ ev, isStart, isEnd }) => {
                      const isWeekStart = day.getDay() === 0
                      const showLabel = isStart || isWeekStart
                      const barShape = `${isStart ? 'rounded-l' : '-ml-1.5 rounded-l-none border-l-0'} ${
                        isEnd ? 'rounded-r' : '-mr-1.5 rounded-r-none border-r-0'
                      }`
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelected(ev)}
                          className={`truncate border px-1.5 py-0.5 text-left text-[11px] leading-tight transition-opacity hover:opacity-80 ${barShape} ${categoryStyle(ev.category)} ${
                            activeCategory && activeCategory !== ev.category ? 'opacity-20' : ''
                          }`}
                          title={ev.title}
                        >
                          {showLabel ? ev.title : ' '}
                        </button>
                      )
                    })}
                  {/* Single-day events as compact chips: small icon + title */}
                  <div className="flex flex-col gap-0.5">
                    {dayEvents
                      .filter((e) => !e.multi)
                      .slice(0, isWeek ? 20 : 3)
                      .map(({ ev }) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelected(ev)}
                          title={ev.title}
                          className={`flex w-full items-start gap-1.5 rounded px-1 py-0.5 text-left transition-[background-color,opacity] hover:bg-foreground/[0.06] ${
                            activeCategory && activeCategory !== ev.category ? 'opacity-20' : ''
                          }`}
                        >
                          <span
                            className={`relative mt-0.5 block size-5 sm:size-6 shrink-0 overflow-hidden rounded border ${categoryStyle(ev.category)}`}
                          >
                            {ev.image_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={ev.image_url}
                                alt=""
                                className="absolute inset-0 h-full w-full object-cover"
                              />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center text-[10px] font-semibold">
                                {ev.title.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </span>
                          <span className="min-w-0 flex-1 line-clamp-2 text-xs sm:text-sm leading-tight text-foreground">
                            <span className="hidden font-medium text-muted-foreground sm:inline">
                              {formatEventTime(ev.start_time, null)}{' '}
                            </span>
                            {ev.title}
                          </span>
                        </button>
                      ))}
                    {!isWeek && dayEvents.filter((e) => !e.multi).length > 3 && (
                      <button
                        type="button"
                        onClick={() => setSelected(dayEvents.filter((e) => !e.multi)[3].ev)}
                        className="px-1 text-left text-xs text-muted-foreground hover:text-foreground"
                      >
                        +{dayEvents.filter((e) => !e.multi).length - 3} more
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <EventDialog
        event={selected}
        onClose={() => setSelected(null)}
        isAdmin={isAdmin}
        onEdit={(ev) => {
          setSelected(null)
          setEditing(ev)
          setFormOpen(true)
        }}
        onDelete={(ev) => {
          setSelected(null)
          setDeleting(ev)
        }}
      />

      <RequestEventDialog
        key={requestDate ?? 'none'}
        open={requestDate !== null}
        onOpenChange={(open) => !open && setRequestDate(null)}
        defaultDate={requestDate ?? undefined}
      />

      <EventFormDialog
        key={editing?.id ?? newEventDate ?? 'new'}
        open={formOpen}
        onOpenChange={(open) => { setFormOpen(open); if (!open) setNewEventDate(undefined) }}
        event={editing}
        defaultDate={newEventDate}
      />

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete event</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{deleting?.title}&quot;? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={isPending}>
              {isPending ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
