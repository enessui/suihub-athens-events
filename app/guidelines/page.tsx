import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { GuidelinesClient } from '@/components/guidelines/guidelines-client'
import { getGuidelinesCached } from '@/lib/site-content'
import { DEFAULT_GUIDELINES } from '@/lib/guidelines'
import { sanitizeGuidelines } from '@/lib/sanitize'
import { getEffectiveIsAdmin } from '@/lib/preview-mode'
import { safe, isAdminSafe } from '@/lib/supabase/safe'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Event Guidelines · SuiHub Athens',
  description: 'Space guidelines for hosting events at SuiHub Athens.',
}

export default async function GuidelinesPage() {
  const [rawContent, trueAdmin] = await Promise.all([
    safe(getGuidelinesCached, DEFAULT_GUIDELINES),
    isAdminSafe(),
  ])
  // Sanitize the admin-authored rich text before it reaches the browser, so a
  // stored <script>/onerror can't run for visitors (rendered via innerHTML).
  const content = sanitizeGuidelines(rawContent)

  return (
    <main className="min-h-svh">
      <SiteHeader pathname="/guidelines" />
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 md:px-6 md:pb-24 md:pt-16">
        <Link
          href="/events"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to events
        </Link>

        <div className="mb-12 max-w-3xl md:mb-16">
          <h1 className="text-[clamp(2.5rem,3.5vw+1rem,4rem)] leading-[1.03]">Space Guidelines</h1>
          <p className="mt-4 text-lg leading-relaxed text-(--color-ink-2)">
            How hosting an event at SuiHub Athens works, from the first request to the night itself.
          </p>
        </div>

        <GuidelinesClient content={content} isAdmin={await getEffectiveIsAdmin(trueAdmin)} />
      </div>
    </main>
  )
}
