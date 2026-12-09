import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { PageHero } from '@/components/page-hero'
import { MeetingRoomBooker } from '@/components/meeting-room/meeting-room-booker'
import { getMeetingBookings } from './actions'
import { DEFAULT_MEETING_ROOM_SETTINGS, firstBookableDate, type MeetingBooking } from '@/lib/meeting-room'
import { getMeetingRoomSettingsCached } from '@/lib/site-content'
import { getEffectiveIsAdmin } from '@/lib/preview-mode'
import { safe, isAdminSafe } from '@/lib/supabase/safe'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'The Launchpad · SuiHub Athens',
  description: 'Book The Launchpad, the private meeting room at SuiHub Athens.',
}

export default async function MeetingRoomPage() {
  const date = firstBookableDate()
  const [bookings, trueAdmin, roomSettings] = await Promise.all([
    safe(() => getMeetingBookings(date), [] as MeetingBooking[]),
    isAdminSafe(),
    safe(getMeetingRoomSettingsCached, DEFAULT_MEETING_ROOM_SETTINGS),
  ])

  const isAdmin = await getEffectiveIsAdmin(trueAdmin)

  return (
    <main className="min-h-svh">
      <SiteHeader pathname="/meeting-room" />
      <PageHero
        photo="/hub/cowork-meeting.jpg"
        title="The Launchpad"
        intro="Our private meeting room on the 3rd floor. Pick a weekday, a start time and how long you need it. An admin confirms each request."
      />
      <div className="mx-auto max-w-6xl px-4 pb-16 md:px-6 md:pb-24">
        <Link
          href="/events"
          className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to events
        </Link>
        <div className="max-w-4xl">
          <MeetingRoomBooker initialDate={date} initialBookings={bookings} isAdmin={isAdmin} open={roomSettings.open} />
        </div>
      </div>
    </main>
  )
}
