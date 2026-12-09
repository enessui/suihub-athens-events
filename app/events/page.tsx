import { getEventsCached } from '@/lib/site-content'
import { SiteHeader } from '@/components/site-header'
import { CalendarView } from '@/components/calendar/calendar-view'
import { getEffectiveIsAdmin } from '@/lib/preview-mode'
import { safe, isAdminSafe } from '@/lib/supabase/safe'
import type { EventRow } from '@/lib/events'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Events · SuiHub Athens',
  description: 'Workshops, talks, socials and more happening at SuiHub Athens.',
}

export default async function EventsPage() {
  const [events, trueAdmin] = await Promise.all([
    safe(getEventsCached, [] as EventRow[]),
    isAdminSafe(),
  ])

  const isAdmin = await getEffectiveIsAdmin(trueAdmin)

  return (
    <main className="min-h-svh">
      <SiteHeader pathname="/events" />
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 md:px-6 md:pb-24 md:pt-16">
        <CalendarView events={events} isAdmin={isAdmin} />
      </div>
    </main>
  )
}
