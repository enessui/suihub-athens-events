import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { GalleryClient } from '@/components/gallery/gallery-client'
import { getGalleryImages, type GalleryImage } from './actions'
import { getEffectiveIsAdmin } from '@/lib/preview-mode'
import { safe, isAdminSafe } from '@/lib/supabase/safe'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Gallery · SuiHub Athens',
  description: 'Photos from events at SuiHub Athens.',
}

export default async function GalleryPage() {
  const [images, trueAdmin] = await Promise.all([
    safe(getGalleryImages, [] as GalleryImage[]),
    isAdminSafe(),
  ])

  const isAdmin = await getEffectiveIsAdmin(trueAdmin)

  return (
    <main className="min-h-svh">
      <SiteHeader pathname="/gallery" />
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 md:px-6 md:pb-24 md:pt-16">
        <Link
          href="/events"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to events
        </Link>

        <GalleryClient
          images={images}
          isAdmin={isAdmin}
          head={
            <>
              <h1 className="text-[clamp(2.5rem,3.5vw+1rem,4rem)] leading-[1.03]">Gallery</h1>
              <p className="mt-4 text-lg leading-relaxed text-(--color-ink-2)">
                Photos from events and happenings at SuiHub Athens.
              </p>
            </>
          }
        />
      </div>
    </main>
  )
}
