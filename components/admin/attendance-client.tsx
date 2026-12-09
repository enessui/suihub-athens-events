'use client'

import { useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { ArrowLeft, Check, Download } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { saveAttendance } from '@/app/admin/attendance/actions'
import { downloadCsv, toCsv } from '@/lib/csv'
import { SPACE_TIME_ZONE } from '@/lib/events'
import { toCount, turnout, type AttendanceCounts, type AttendanceMap } from '@/lib/attendance'

export type AttendanceEvent = { id: string; title: string; start_time: string; host: string | null }

type Tab = 'past' | 'upcoming'

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: SPACE_TIME_ZONE,
  })
}

export function AttendanceClient({
  events,
  attendance: initial,
  loadError,
  now,
}: {
  events: AttendanceEvent[]
  attendance: AttendanceMap
  loadError: string | null
  now: string
}) {
  const [attendance, setAttendance] = useState(initial)
  const [tab, setTab] = useState<Tab>('past')

  const past = useMemo(() => events.filter((e) => e.start_time <= now), [events, now])
  // Upcoming soonest first; past newest first (the order they arrive in)
  const upcoming = useMemo(() => events.filter((e) => e.start_time > now).reverse(), [events, now])
  const shown = tab === 'past' ? past : upcoming

  // Totals over the events that have counts
  const totals = useMemo(() => {
    const counted = events.map((e) => attendance[e.id]).filter((c): c is AttendanceCounts => !!c && c.attended !== null)
    const attended = counted.reduce((a, c) => a + (c.attended ?? 0), 0)
    const withBoth = counted.filter((c) => c.registered)
    const registered = withBoth.reduce((a, c) => a + (c.registered ?? 0), 0)
    const cameOfRegistered = withBoth.reduce((a, c) => a + (c.attended ?? 0), 0)
    return {
      events: counted.length,
      attended,
      turnout: registered ? Math.round((cameOfRegistered / registered) * 100) : null,
      missing: past.filter((e) => attendance[e.id]?.attended == null).length,
    }
  }, [events, attendance, past])

  function exportCsv() {
    const rows = events.map((e) => {
      const c = attendance[e.id]
      return {
        date: new Date(e.start_time).toLocaleDateString('en-CA', { timeZone: SPACE_TIME_ZONE }),
        event: e.title,
        host: e.host ?? '',
        registered: c?.registered ?? '',
        attended: c?.attended ?? '',
        turnout: turnout(c) === null ? '' : `${turnout(c)}%`,
      }
    })
    downloadCsv('suihub-attendance.csv', toCsv(rows, ['date', 'event', 'host', 'registered', 'attended', 'turnout']))
  }

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 md:px-6">
          <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" />
            Back to admin
          </Link>
          <Button variant="outline" size="sm" onClick={exportCsv} disabled={events.length === 0}>
            <Download className="size-4" />
            Export CSV
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Attendance</h1>
        <p className="mt-2 text-muted-foreground">
          How many registered for each event and how many came. Only admins see this.
        </p>

        {loadError && (
          <p className="mt-6 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Couldn&apos;t load events: {loadError}
          </p>
        )}

        <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Events counted" value={String(totals.events)} />
          <Stat label="People who came" value={totals.attended.toLocaleString('en-US')} />
          <Stat label="Turnout" value={totals.turnout === null ? 'n/a' : `${totals.turnout}%`} hint="Came, out of registered" />
          <Stat label="Past events to fill in" value={String(totals.missing)} />
        </dl>

        <div role="group" aria-label="Which events" className="mt-10 flex gap-6 border-b border-border">
          {(
            [
              ['past', `Past (${past.length})`],
              ['upcoming', `Upcoming (${upcoming.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
              className={`-mb-px border-b-2 pb-2.5 text-sm font-medium transition-colors ${
                tab === id ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className="py-10 text-center text-muted-foreground">No {tab} events.</p>
        ) : (
          <ul className="divide-y divide-border">
            {shown.map((e) => (
              <AttendanceRow
                key={e.id}
                event={e}
                counts={attendance[e.id]}
                onSaved={(c) =>
                  setAttendance((prev) => {
                    const next = { ...prev }
                    if (c.registered === null && c.attended === null) delete next[e.id]
                    else next[e.id] = c
                    return next
                  })
                }
              />
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

function AttendanceRow({
  event,
  counts,
  onSaved,
}: {
  event: AttendanceEvent
  counts: AttendanceCounts | undefined
  onSaved: (c: AttendanceCounts) => void
}) {
  const [registered, setRegistered] = useState(counts?.registered?.toString() ?? '')
  const [attended, setAttended] = useState(counts?.attended?.toString() ?? '')
  const [isPending, startTransition] = useTransition()

  const savedReg = counts?.registered?.toString() ?? ''
  const savedAtt = counts?.attended?.toString() ?? ''
  const dirty = registered !== savedReg || attended !== savedAtt
  const invalid =
    (registered !== '' && toCount(registered) === null) || (attended !== '' && toCount(attended) === null)
  const pct = turnout({ registered: toCount(registered), attended: toCount(attended) })

  function save(e: React.FormEvent) {
    e.preventDefault()
    if (!dirty || invalid) return
    const next = { registered: toCount(registered), attended: toCount(attended) }
    startTransition(async () => {
      const result = await saveAttendance({ eventId: event.id, ...next })
      if (result?.error) {
        toast.error(result.error)
        return
      }
      onSaved(next)
      toast.success(`Saved ${event.title}`)
    })
  }

  const idReg = `reg-${event.id}`
  const idAtt = `att-${event.id}`

  return (
    <li>
      <form onSubmit={save} className="grid grid-cols-1 items-center gap-3 py-4 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{fmtDate(event.start_time)}</p>
          <p className="truncate font-medium">{event.title}</p>
          {event.host && <p className="truncate text-sm text-muted-foreground">{event.host}</p>}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="grid gap-1">
            <label htmlFor={idReg} className="text-xs text-muted-foreground">Registered</label>
            <Input
              id={idReg}
              inputMode="numeric"
              pattern="[0-9]*"
              value={registered}
              onChange={(ev) => setRegistered(ev.target.value.replace(/[^0-9]/g, ''))}
              className="w-24 tabular-nums"
              placeholder="0"
            />
          </div>
          <div className="grid gap-1">
            <label htmlFor={idAtt} className="text-xs text-muted-foreground">Came</label>
            <Input
              id={idAtt}
              inputMode="numeric"
              pattern="[0-9]*"
              value={attended}
              onChange={(ev) => setAttended(ev.target.value.replace(/[^0-9]/g, ''))}
              className="w-24 tabular-nums"
              placeholder="0"
            />
          </div>
          <div className="w-16 pb-2 text-right text-sm tabular-nums text-muted-foreground" aria-label="Turnout">
            {pct === null ? '' : `${pct}%`}
          </div>
          <Button type="submit" size="sm" className="mb-0.5" disabled={!dirty || invalid || isPending}>
            {!dirty && (savedReg || savedAtt) ? <Check className="size-4" /> : null}
            {isPending ? 'Saving…' : !dirty && (savedReg || savedAtt) ? 'Saved' : 'Save'}
          </Button>
        </div>
      </form>
    </li>
  )
}
