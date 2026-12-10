'use client'

import { useEffect, useState } from 'react'

export type TvSlide = {
  id: string
  title: string
  description: string | null
  category: string
  host: string | null
  room: string | null
  imageUrl: string | null
  day: string
  month: string
  weekday: string
  monthLabel: string
  time: string
  inviteOnly: boolean
  registerable: boolean
  qr: string | null
}

const SLIDE_MS = 14000

export function TvCarousel({ slides }: { slides: TvSlide[] }) {
  const [index, setIndex] = useState(0)
  const [clock, setClock] = useState('')

  useEffect(() => {
    const tick = () =>
      setClock(
        new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          timeZone: 'Europe/Athens',
        }),
      )
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (slides.length <= 1) return
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS)
    return () => clearInterval(t)
  }, [slides.length])

  return (
    <div className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-(--color-paper) font-sans text-(--color-ink)">
      <style>{`
        @keyframes tvProgress { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        @keyframes tvKenBurns { from { transform: scale(1.04) } to { transform: scale(1.16) } }
        @media (prefers-reduced-motion: reduce) {
          .tv-kenburns { animation: none !important; transform: none !important; }
        }
      `}</style>

      {/* Top bar */}
      <header className="flex shrink-0 items-center justify-between px-[3vw] py-[2.4vh]">
        <div className="flex items-center gap-[1.4vw]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/suihub-wordmark.png" alt="SuiHub Athens" className="h-[4.4vh] w-auto" />
          <div className="h-[3vh] w-px bg-(--color-rule)" />
          <p className="text-[2.1vh] font-medium text-(--color-ink-2)">What&apos;s on at SuiHub Athens</p>
        </div>
        <div className="flex items-baseline gap-[1.6vw]">
          {slides.length > 0 && (
            <p className="text-[2.1vh] text-(--color-ink-3)">{slides[index]?.monthLabel}</p>
          )}
          <p className="font-heading text-[3vh] tabular-nums text-(--color-ink)">{clock}</p>
        </div>
      </header>

      {/* Slides */}
      <div className="relative flex-1">
        {slides.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-[2vh] text-center">
            <p className="font-heading text-[5vh]">No upcoming events right now</p>
            <p className="text-[2.4vh] text-(--color-ink-2)">Check back soon. New events are added often.</p>
          </div>
        ) : (
          slides.map((s, i) => <Slide key={s.id} slide={s} active={i === index} />)
        )}
      </div>

      {/* Progress + counter */}
      {slides.length > 1 && (
        <footer className="flex shrink-0 items-center gap-[1.4vw] px-[3vw] py-[2.2vh]">
          <div className="h-[0.5vh] flex-1 overflow-hidden rounded-full bg-(--color-rule)">
            <div
              key={index}
              className="h-full origin-left rounded-full bg-(--color-signal)"
              style={{ animation: `tvProgress ${SLIDE_MS}ms linear forwards` }}
            />
          </div>
          <p className="text-[1.9vh] tabular-nums text-(--color-ink-3)">
            {index + 1} of {slides.length}
          </p>
        </footer>
      )}
    </div>
  )
}

function Slide({ slide, active }: { slide: TvSlide; active: boolean }) {
  return (
    <div
      className={`absolute inset-0 flex px-[3vw] pb-[1vh] transition-opacity duration-700 ${
        active ? 'z-10 opacity-100' : 'z-0 opacity-0'
      }`}
    >
      {/* Left: cover + headline */}
      <div className="relative flex-1 overflow-hidden rounded-[2.4vh] bg-(--color-paper-2)">
        {slide.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={slide.imageUrl}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover ${active ? 'tv-kenburns' : ''}`}
            style={active ? { animation: `tvKenBurns ${SLIDE_MS + 800}ms ease-out forwards` } : undefined}
          />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_10%,color-mix(in_oklab,var(--color-signal)_28%,var(--color-paper-2)),var(--color-paper-2)_70%)]" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-(--color-paper) via-(--color-paper)/45 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-[2vh] p-[3vw]">
          <h1 className="max-w-[46vw] font-heading text-[5.6vh] leading-[1.04] tracking-[-0.022em] text-balance">
            {slide.title}
          </h1>
          {slide.description && (
            <p className="line-clamp-3 max-w-[42vw] text-[2.3vh] leading-snug text-(--color-ink-2)">
              {slide.description}
            </p>
          )}
        </div>
      </div>

      {/* Right: date, details, QR */}
      <aside className="flex w-[30vw] shrink-0 flex-col justify-between py-[1vh] pl-[3vw]">
        <div>
          <div className="flex items-end gap-[1.5vw]">
            <span className="font-heading text-[14vh] leading-[0.85] tracking-[-0.03em] text-(--color-signal) tabular-nums">
              {slide.day}
            </span>
            <div className="pb-[1.5vh]">
              <p className="font-heading text-[3.6vh] leading-none">{slide.month}</p>
              <p className="mt-[0.6vh] text-[2.2vh] text-(--color-ink-2)">{slide.weekday}</p>
            </div>
          </div>

          <dl className="mt-[3.5vh] flex flex-col divide-y divide-(--color-rule) border-y border-(--color-rule) text-[2.3vh]">
            <Row label="Time" value={slide.time} />
            {slide.room && <Row label="Where" value={slide.room} />}
            {slide.host && <Row label="Host" value={slide.host} />}
          </dl>
        </div>

        {/* Sign-up */}
        <div className="flex items-center gap-[1.8vw]">
          {slide.qr ? (
            <>
              <div
                className="h-[16vh] w-[16vh] shrink-0 rounded-[1.6vh] bg-(--color-well-card) p-[1.2vh] [&>svg]:h-full [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: slide.qr }}
              />
              <div>
                <p className="font-heading text-[2.8vh] leading-tight">
                  {slide.registerable ? 'Scan to sign up' : 'Scan for all events'}
                </p>
                <p className="mt-[0.6vh] text-[1.9vh] text-(--color-ink-2)">
                  {slide.registerable ? 'Point your camera at the code' : 'See the full calendar on your phone'}
                </p>
              </div>
            </>
          ) : (
            <div className="rounded-[1.6vh] bg-(--color-paper-2) px-[2vw] py-[2vh]">
              <p className="font-heading text-[2.8vh] text-(--color-signal)">
                {slide.inviteOnly ? 'Invite only' : 'Ask our team to join'}
              </p>
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-[1.2vw] py-[1.4vh]">
      <dt className="w-[6vw] shrink-0 text-[1.9vh] text-(--color-ink-3)">{label}</dt>
      <dd className="font-medium text-(--color-ink)">{value}</dd>
    </div>
  )
}
