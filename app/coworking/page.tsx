import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, UserCheck, CalendarDays, AlertTriangle, DoorOpen } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { CoworkingClient } from '@/components/coworking/coworking-client'
import { OpenStatus } from '@/components/coworking/open-status'
import { NewsletterSignup } from '@/components/coworking/newsletter-signup'
import { OriginsMap } from '@/components/coworking/origins-map'
import { SpaceSwitcher, type Space } from '@/components/coworking/space-switcher'
import { PageHero, PaneRow } from '@/components/page-hero'
import { FindUs } from '@/components/find-us'
import { MeetingRoomBooker } from '@/components/meeting-room/meeting-room-booker'
import { getMeetingBookings } from '@/app/meeting-room/actions'
import { DEFAULT_MEETING_ROOM_SETTINGS, firstBookableDate, type MeetingBooking } from '@/lib/meeting-room'
import { getCoworkingCached, getMemberCountCached, getEventsCached, getOriginsCached, getMeetingRoomSettingsCached } from '@/lib/site-content'
import { DEFAULT_COWORKING } from '@/lib/coworking'
import { DEFAULT_ORIGINS } from '@/lib/coworker-origins'
import { getEffectiveIsAdmin } from '@/lib/preview-mode'
import { safe, isAdminSafe } from '@/lib/supabase/safe'
import { createClient } from '@/lib/supabase/server'
import { eventDayKey, formatEventTime, type EventRow } from '@/lib/events'

export const dynamic = 'force-dynamic'

type Props = { searchParams: Promise<{ space?: string }> }

async function activeSpace(searchParams: Props['searchParams']): Promise<Space> {
  return (await searchParams).space === 'launchpad' ? 'launchpad' : 'lounge'
}

export async function generateMetadata({ searchParams }: Props) {
  return (await activeSpace(searchParams)) === 'launchpad'
    ? {
        title: 'The Launchpad · SuiHub Athens',
        description: 'Book The Launchpad, the private meeting room at SuiHub Athens.',
      }
    : {
        title: 'Coworking Lounge · SuiHub Athens',
        description: 'Free, open coworking space in Athens. Walk-ins welcome. Desks, coffee, Wi-Fi, community.',
      }
}

function athensToday(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Athens' })
}

export default async function CoworkingPage({ searchParams }: Props) {
  const space = await activeSpace(searchParams)
  const bookingDate = firstBookableDate()

  // Each tab loads only its own data.
  const lounge = space === 'lounge'
  const [content, trueAdmin, memberCount, events, origins, bookings, roomSettings] = await Promise.all([
    lounge ? safe(getCoworkingCached, DEFAULT_COWORKING) : DEFAULT_COWORKING,
    isAdminSafe(),
    lounge ? safe(getMemberCountCached, 0) : 0,
    lounge ? safe(getEventsCached, [] as EventRow[]) : ([] as EventRow[]),
    lounge ? safe(getOriginsCached, DEFAULT_ORIGINS) : DEFAULT_ORIGINS,
    lounge ? ([] as MeetingBooking[]) : safe(() => getMeetingBookings(bookingDate), [] as MeetingBooking[]),
    lounge ? DEFAULT_MEETING_ROOM_SETTINGS : safe(getMeetingRoomSettingsCached, DEFAULT_MEETING_ROOM_SETTINGS),
  ])

  const isAdmin = await getEffectiveIsAdmin(trueAdmin)
  const todayKey = athensToday()

  const isClosure = (e: EventRow) => /clos/i.test(e.title)
  const todaysEvents = events.filter((e) => eventDayKey(e.start_time) === todayKey && !isClosure(e))
  const upcomingClosures = events
    .filter((e) => isClosure(e) && eventDayKey(e.start_time) >= todayKey)
    .slice(0, 2)

  // FAQ structured data for SEO ("free coworking Athens")
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <main className="min-h-svh">
      <SiteHeader pathname="/coworking" />

      {space === 'launchpad' ? (
        <PageHero
          photo="/hub/cowork-meeting.jpg"
          title="The Launchpad"
          intro="Our private meeting room on the 3rd floor. Pick a weekday, a start time and how long you need it. An admin confirms each request."
        >
          <SpaceSwitcher active={space} />
        </PageHero>
      ) : (
        <PageHero
          photo="/hub/cowork-lobby.jpg"
          title="Coworking Lounge"
          intro="A free, open, community-driven workspace in the heart of Athens."
          aside={
            <>
              <PaneRow label="Right now">
                <OpenStatus />
              </PaneRow>
              {memberCount > 0 && (
                <PaneRow label="Registered">
                  <span className="inline-flex items-center gap-2 tabular-nums">
                    <UserCheck className="size-4 text-primary" />
                    {memberCount.toLocaleString()}
                  </span>
                </PaneRow>
              )}
              {todaysEvents.length > 0 && (
                <div className="border-t border-foreground/[0.07] px-4 py-4">
                  <p className="mb-3 flex items-center gap-2 text-[0.9375rem] text-(--color-ink-2)">
                    <CalendarDays className="size-4 text-primary" />
                    Today at SuiHub
                  </p>
                  <ul className="flex flex-col gap-2">
                    {todaysEvents.map((e) => (
                      <li key={e.id} className="flex items-baseline justify-between gap-3 text-[0.9375rem]">
                        <span className="min-w-0 truncate font-medium">{e.title}</span>
                        <span className="shrink-0 tabular-nums text-muted-foreground">
                          {formatEventTime(e.start_time, null)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          }
        >
          <SpaceSwitcher active={space} />
        </PageHero>
      )}

      <div className="mx-auto max-w-6xl px-4 pb-16 md:px-6 md:pb-24">
        <Link
          href="/events"
          className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to events
        </Link>

        {space === 'launchpad' ? (
          <div className="max-w-4xl">
            <MeetingRoomBooker initialDate={bookingDate} initialBookings={bookings} isAdmin={isAdmin} open={roomSettings.open} />
          </div>
        ) : (
          <>
            {/* Closure notices */}
            {upcomingClosures.length > 0 && (
              <ul className="mb-10 border-y border-(--color-accent-2)/40">
                {upcomingClosures.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-start gap-3 border-t border-(--color-accent-2)/25 py-4 text-[0.9375rem] text-(--color-accent-2) first:border-t-0"
                  >
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                    <span>
                      <span className="font-semibold">
                        {new Date(e.start_time).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric',
                          timeZone: 'Europe/Athens',
                        })}
                      </span>
                      : {e.title}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {/* Photos of the space */}
            <div className="mb-6 grid grid-cols-3 gap-2 md:gap-3">
              {[
                { src: '/hub/cowork-bar.jpg', alt: 'The bar, builders welcome' },
                { src: '/hub/cowork-meeting.jpg', alt: 'The Launchpad meeting room' },
                { src: '/hub/cowork-lobby.jpg', alt: 'Reception and lounge' },
              ].map((p) => (
                <div key={p.src} className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-inner)] bg-(--color-paper-2) md:rounded-[var(--radius-card)]">
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    sizes="(max-width: 768px) 33vw, 380px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            <CoworkingClient content={content} isAdmin={isAdmin} />

            <OriginsMap content={origins} isAdmin={isAdmin} />

            {/* Need a private space? */}
            <Link
              href="/coworking?space=launchpad"
              className="group mt-16 grid items-center gap-6 overflow-hidden rounded-[var(--radius-card)] bg-(--color-paper-2) transition-colors hover:bg-(--color-paper-3) md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
            >
              <div className="relative aspect-[16/9] md:aspect-auto md:h-full md:min-h-56">
                <Image src="/hub/cowork-meeting.jpg" alt="" fill sizes="(max-width: 768px) 100vw, 460px" className="object-cover" />
              </div>
              <div className="px-6 pb-8 md:py-10 md:pr-10">
                <h2 className="flex items-center gap-2.5 text-[clamp(1.75rem,1.5vw+1rem,2.25rem)] leading-tight">
                  <DoorOpen className="size-6 shrink-0 text-primary" />
                  Need a private space?
                </h2>
                <p className="mt-3 max-w-[44ch] text-[0.9375rem] leading-relaxed text-(--color-ink-2)">
                  Request The Launchpad, our 3rd floor meeting room, for as long as you need it.
                </p>
                <span className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-[0.9375rem] font-semibold text-primary-foreground transition-colors group-hover:bg-(--color-signal-hi)">
                  Book The Launchpad
                </span>
              </div>
            </Link>
          </>
        )}

        <FindUs />

        <NewsletterSignup />
      </div>

      {/* FAQ schema for SEO */}
      {lounge && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
        />
      )}
    </main>
  )
}
