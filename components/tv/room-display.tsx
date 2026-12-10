'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ROOM_OPEN,
  ROOM_CLOSE,
  athensNow,
  formatDay,
  formatMinute,
  formatRange,
  isWeekend,
} from '@/lib/meeting-room'
import { COLORS, roomStatus, tint, type RoomSlot } from '@/components/tv/room-status'

export type { RoomSlot }

const TICK_MS = 15_000 // clock and status
const REFRESH_MS = 60_000 // bookings
const STALE_MS = 5 * 60_000 // warn if bookings haven't refreshed for this long
const RELOAD_MS = 6 * 60 * 60_000 // full reload now and then, to pick up new deploys

const SPAN = ROOM_CLOSE - ROOM_OPEN
function shortDay(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

const leftPct = (m: number) => `${((m - ROOM_OPEN) / SPAN) * 100}%`
const widthPct = (minutes: number) => `${(minutes / SPAN) * 100}%`

export function RoomDisplay({
  schedule,
  days,
  initialNow,
  qr,
}: {
  /** null when the bookings couldn't be loaded */
  schedule: RoomSlot[] | null
  /** Today first, then the following weekdays */
  days: string[]
  initialNow: { date: string; minute: number }
  qr: string | null
}) {
  const router = useRouter()
  const [now, setNow] = useState(initialNow)
  const [wallClock, setWallClock] = useState<number | null>(null)
  const [receivedAt, setReceivedAt] = useState<number | null>(null)

  useEffect(() => {
    const tick = () => {
      setNow(athensNow())
      setWallClock(Date.now())
    }
    tick()
    const t = setInterval(tick, TICK_MS)
    const r = setInterval(() => router.refresh(), REFRESH_MS)
    const reload = setTimeout(() => window.location.reload(), RELOAD_MS)
    return () => {
      clearInterval(t)
      clearInterval(r)
      clearTimeout(reload)
    }
  }, [router])

  // Every successful refresh hands us a new schedule; remember when.
  useEffect(() => setReceivedAt(Date.now()), [schedule])

  const stale = wallClock !== null && receivedAt !== null && wallClock - receivedAt > STALE_MS

  const today = schedule ? schedule.filter((b) => b.date === now.date) : null
  const status = roomStatus(now, today)
  const openToday = !isWeekend(now.date)
  const showNowLine = openToday && now.minute >= ROOM_OPEN && now.minute <= ROOM_CLOSE

  // Today's list: the current booking and what's ahead. Finished ones are
  // only counted, so a busy day still fits on screen.
  const finished = (today ?? []).filter((b) => b.end <= now.minute)
  const ahead = (today ?? []).filter((b) => b.end > now.minute).slice(0, 6)

  const upcoming = days.filter((d) => d > now.date).slice(0, 4)

  return (
    <div className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-(--color-paper) font-sans text-(--color-ink)">
      {/* Top bar */}
      <header className="flex shrink-0 items-center justify-between px-[5.33vmin] py-[2.5vmin]">
        <div className="flex items-center gap-[2.13vmin]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/suihub-wordmark.png" alt="SuiHub Athens" className="h-[4.8vmin] w-auto" />
          <div className="h-[3.5vmin] w-px bg-(--color-rule)" />
          <p className="whitespace-nowrap text-[2.6vmin] font-medium text-(--color-ink-2)">
            The Launchpad, 3rd floor
          </p>
        </div>
        <div className="flex items-baseline gap-[2.67vmin]">
          <p className="whitespace-nowrap text-[2.4vmin] text-(--color-ink-3)">{formatDay(now.date)}</p>
          <p className="font-heading text-[4.4vmin] tabular-nums">{formatMinute(now.minute)}</p>
        </div>
      </header>

      <main className="grid min-h-0 flex-1 grid-cols-[1.25fr_1fr] gap-[4.44vmin] px-[5.33vmin] pb-[2vmin] portrait:grid-cols-1 portrait:grid-rows-[auto_1fr]">
        {/* Status */}
        <section
          className="flex min-h-0 flex-col justify-between gap-[4vmin] rounded-[2.5vmin] border-2 p-[4vmin] portrait:min-h-[40vmin]"
          style={{ borderColor: tint(status.color, 40), backgroundColor: tint(status.color, 8) }}
        >
          <div>
            <div className="flex items-center gap-[2.67vmin]">
              <span
                className="size-[4vmin] shrink-0 rounded-full"
                style={{ backgroundColor: status.color, boxShadow: `0 0 4vmin ${tint(status.color, 60)}` }}
              />
              <h1
                className={`${status.label.length > 10 ? 'text-[7vmin]' : 'text-[10vmin]'} font-heading leading-none tracking-[-0.025em]`}
                style={{ color: status.color }}
              >
                {status.label}
              </h1>
            </div>
            <p className="mt-[3vmin] text-[4.2vmin] text-(--color-ink)">{status.detail}</p>
          </div>

          {openToday && today && (
            <div>
              <p className="mb-[1.5vmin] text-[2.4vmin] text-(--color-ink-3)">Today</p>
              <div className="relative h-[7vmin] overflow-hidden rounded-[1.2vmin] bg-(--color-paper-3)">
                {today.map((b) => (
                  <div
                    key={b.id}
                    className="absolute inset-y-0"
                    style={{
                      left: leftPct(b.start),
                      width: widthPct(b.end - b.start),
                      backgroundColor: b.status === 'approved' ? tint(COLORS.inUse, 80) : tint(COLORS.reserved, 60),
                      borderLeft: '2px solid var(--color-paper)',
                      borderRight: '2px solid var(--color-paper)',
                    }}
                  />
                ))}
                {showNowLine && (
                  <div
                    className="absolute inset-y-0 w-[0.62vmin] bg-(--color-ink) shadow-[0_0_1.5vh_var(--color-ink)]"
                    style={{ left: leftPct(now.minute) }}
                  />
                )}
              </div>
              <div className="relative mt-[1vmin] h-[2.6vmin] text-[2vmin] tabular-nums text-(--color-ink-3)">
                {Array.from({ length: SPAN / 60 + 1 }, (_, i) => ROOM_OPEN + i * 60).map((m, i, all) => (
                  <span
                    key={m}
                    className={`absolute ${i === 0 ? '' : i === all.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
                    style={{ left: leftPct(m) }}
                  >
                    {m / 60}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Schedule */}
        <section className="flex min-h-0 flex-col gap-[3.5vmin] overflow-hidden">
          <div>
            <h2 className="mb-[1.5vmin] font-heading text-[3.4vmin]">Booked today</h2>
            {!openToday ? (
              <p className="text-[3vmin] text-(--color-ink-3)">Closed today</p>
            ) : !today ? (
              <p className="text-[3vmin] text-(--color-ink-3)">Couldn&apos;t load bookings</p>
            ) : today.length === 0 ? (
              <p className="text-[3vmin] text-(--color-success)">Nothing booked. Free all day.</p>
            ) : (
              <ul className="flex flex-col gap-[1vmin]">
                {finished.length > 0 && (
                  <li className="text-[2.2vmin] text-(--color-ink-3)">
                    {finished.length} earlier {finished.length === 1 ? 'booking' : 'bookings'} finished
                  </li>
                )}
                {ahead.map((b) => {
                  const current = b.start <= now.minute && now.minute < b.end
                  const color = b.status === 'approved' ? COLORS.inUse : COLORS.reserved
                  return (
                    <li
                      key={b.id}
                      className={`flex items-center justify-between rounded-[1.2vmin] px-[2.13vmin] py-[1.3vmin] ${current ? 'bg-(--color-paper-3)' : 'bg-(--color-paper-2)'}`}
                    >
                      <span className="font-heading text-[3.6vmin] tabular-nums">{formatRange(b.start, b.end)}</span>
                      <span className="flex items-center gap-[1.07vmin] text-[2.2vmin] font-medium" style={{ color }}>
                        <span className="size-[1.4vmin] rounded-full" style={{ backgroundColor: color }} />
                        {current ? 'Now' : b.status === 'approved' ? 'Booked' : 'Awaiting approval'}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {schedule && upcoming.length > 0 && (
            <div className="min-h-0">
              <h2 className="mb-[1.5vmin] font-heading text-[3.4vmin]">Coming up</h2>
              <ul className="flex flex-col gap-[1.2vmin]">
                {upcoming.map((d) => {
                  const slots = schedule.filter((b) => b.date === d)
                  return (
                    <li key={d} className="flex items-baseline gap-[2.13vmin] text-[2.6vmin]">
                      <span className="w-[18vmin] shrink-0 whitespace-nowrap font-medium text-(--color-ink)">{shortDay(d)}</span>
                      {slots.length === 0 ? (
                        <span className="text-(--color-ink-3)">Free all day</span>
                      ) : (
                        <span className="min-w-0 truncate tabular-nums text-(--color-ink-2)">
                          {slots
                            .slice(0, 2)
                            .map((b) => formatRange(b.start, b.end))
                            .join('   ')}
                          {slots.length > 2 && <span className="text-(--color-ink-3)">{`   +${slots.length - 2} more`}</span>}
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="flex shrink-0 items-center justify-between gap-[3.56vmin] border-t border-(--color-rule) px-[5.33vmin] py-[2vmin]">
        <div className="flex items-center gap-[2.67vmin]">
          {qr && (
            <div
              className="size-[11vmin] shrink-0 rounded-[1vmin] bg-(--color-well-card) p-[0.6vmin] [&>svg]:size-full"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
          )}
          <div>
            <p className="font-heading text-[3.2vmin]">Need the room? Scan to book.</p>
            <p className="text-[2.1vmin] text-(--color-ink-2)">
              Pick a time and length. The SuiHub team confirms every request.
            </p>
          </div>
        </div>
        {stale && receivedAt !== null && (
          <p className="flex items-center gap-[1.07vmin] text-[1.9vmin] text-(--color-accent-2)">
            <span className="size-[1.2vmin] rounded-full bg-(--color-accent-2)" />
            Not updated since{' '}
            {new Date(receivedAt).toLocaleTimeString('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
              timeZone: 'Europe/Athens',
            })}
          </p>
        )}
      </footer>
    </div>
  )
}
