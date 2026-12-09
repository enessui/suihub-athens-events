import { ExternalLink } from 'lucide-react'
import { X_HANDLE, X_URL } from '@/lib/social'
import { XLogo } from '@/components/social/x-logo'

/**
 * "Follow us on X". The QR code sits on a bone well, as the real card a
 * visitor scans with their phone; it shows on larger screens only.
 */
export function FollowOnX({ qr }: { qr: string | null }) {
  return (
    <section className="grid items-center gap-10 border-t border-border pt-16 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-16 md:pt-24">
      <div className="min-w-0">
        <h2 className="text-[clamp(2rem,2.5vw+1rem,3rem)] leading-[1.05]">Follow us on X</h2>
        <p className="mt-3 text-lg font-medium text-primary">@{X_HANDLE}</p>
        <p className="mt-3 max-w-[44ch] text-[0.9375rem] leading-relaxed text-(--color-ink-2)">
          Be the first to hear about events, workshops and what&apos;s happening at the hub.
        </p>
        <a
          href={X_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-colors hover:bg-foreground/85"
        >
          <XLogo className="size-4" />
          Follow @{X_HANDLE}
          <ExternalLink className="size-3.5 opacity-70" />
        </a>
      </div>

      {qr && (
        <figure className="hidden min-w-0 md:block">
          <div className="flex aspect-[5/4] items-center justify-center rounded-[var(--radius-card)] bg-(--color-well)">
            <div className="w-[52%] rounded-[var(--radius-inner)] bg-(--color-well-card) p-3 shadow-[0_18px_40px_-20px_color-mix(in_oklab,var(--color-well-ink)_45%,transparent)]">
              <div
                className="aspect-square w-full [&>svg]:block [&>svg]:size-full"
                dangerouslySetInnerHTML={{ __html: qr }}
              />
            </div>
          </div>
          <figcaption className="mt-3 text-sm text-muted-foreground">Scan with your phone</figcaption>
        </figure>
      )}
    </section>
  )
}
