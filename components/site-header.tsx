import Image from 'next/image'
import Link from 'next/link'
import { Eye, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isAdminSafe } from '@/lib/supabase/safe'
import { RequestEventButton } from '@/components/calendar/request-event-button'
import { ThemeToggle } from '@/components/theme-toggle'
import { MobileNav } from '@/components/mobile-nav'
import { AnnouncementBanner } from '@/components/announcement-banner'
import { PreviewBanner } from '@/components/preview-banner'
import { isPreviewMode } from '@/lib/preview-mode'
import { enablePreviewMode } from '@/app/preview/actions'
import { getAnnouncementCached } from '@/lib/site-content'
import { safe } from '@/lib/supabase/safe'
import { DEFAULT_ANNOUNCEMENT } from '@/lib/announcement'
import { cn } from '@/lib/utils'

// Menu items in the top bar: large enough to read and tap at a glance.
const NAV_BUTTON = 'h-10 rounded-lg px-3 text-[15px] font-semibold lg:px-4 lg:text-base'

export async function SiteHeader({ pathname = '/' }: { pathname?: string }) {
  // Run in parallel — these used to await one after another, adding ~600ms to
  // every page. isAdminSafe() is request-cached, so it costs nothing when the
  // page has already asked for it.
  const [trueAdmin, preview, announcement] = await Promise.all([
    isAdminSafe(),
    isPreviewMode(),
    safe(getAnnouncementCached, DEFAULT_ANNOUNCEMENT),
  ])
  const isAdmin = trueAdmin && !preview

  return (
    <>
      <header className="relative border-b border-border bg-card">
        <div className="mx-auto flex h-[4.5rem] max-w-6xl md:h-20 items-center justify-between gap-4 px-4 md:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center">
              <Image
                src="/suihub-wordmark.png"
                alt="SuiHub"
                width={620}
                height={200}
                priority
                sizes="140px"
                className="brand-mark block h-9 w-auto md:h-11"
              />
            </Link>
            <span className="hidden lg:flex items-center whitespace-nowrap text-sm font-medium text-foreground leading-none">
              Powered by <span className="text-primary ml-1">Sui</span>
            </span>
          </div>
          <div className="flex items-center gap-1 md:hidden">
            <ThemeToggle className="size-11" />
            <MobileNav />
          </div>
          <div className="hidden md:flex items-center gap-1.5 lg:gap-2">
            <RequestEventButton className={cn(NAV_BUTTON, 'rounded-full')} />
            <Button
              render={<Link href="/reserve" />}
              nativeButton={false}
              className={cn(NAV_BUTTON, 'rounded-full bg-foreground/[0.06] text-foreground hover:bg-foreground/10')}
            >
              Visit us
            </Button>
            <Button
              render={<Link href="/events" />}
              nativeButton={false}
              variant="ghost"
              className={cn(NAV_BUTTON, 'text-foreground/80 hover:text-foreground hover:bg-accent')}
            >
              Events
            </Button>
            <Button
              render={<Link href="/coworking" />}
              nativeButton={false}
              variant="ghost"
              className={cn(NAV_BUTTON, 'text-foreground/80 hover:text-foreground hover:bg-accent')}
            >
              Coworking
            </Button>
            <Button
              render={<Link href="/guidelines" />}
              nativeButton={false}
              variant="ghost"
              className={cn(NAV_BUTTON, 'text-foreground/80 hover:text-foreground hover:bg-accent')}
            >
              Guidelines
            </Button>
            <Button
              render={<Link href="/gallery" />}
              nativeButton={false}
              variant="ghost"
              className={cn(NAV_BUTTON, 'text-foreground/80 hover:text-foreground hover:bg-accent')}
            >
              Gallery
            </Button>
            {isAdmin && (
              <form action={enablePreviewMode.bind(null, pathname)}>
                <Button type="submit" variant="ghost" className={cn(NAV_BUTTON, 'text-muted-foreground hover:text-foreground hover:bg-accent')}>
                  <Eye className="size-4" />
                  Preview
                </Button>
              </form>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>
      <AnnouncementBanner content={announcement} isAdmin={isAdmin} />
      {preview && trueAdmin && <PreviewBanner />}
      {isAdmin && (
        <div className="fixed bottom-6 right-6 z-40">
          <Link
            href="/admin"
            className="flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-lg transition-[background-color,box-shadow] hover:bg-primary/90 hover:shadow-xl"
          >
            <ShieldCheck className="size-4" />
            Admin
          </Link>
        </div>
      )}
    </>
  )
}
