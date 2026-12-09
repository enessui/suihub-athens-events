import Image from 'next/image'
import Link from 'next/link'
import { Clock, Mail, MapPin } from 'lucide-react'
import { FooterNewsletter } from '@/components/footer-newsletter'
import { X_HANDLE, X_URL } from '@/lib/social'

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-(--color-shade) text-foreground">
      {/* Newsletter */}
      <div className="border-b border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-6">
          <div>
            <p className="text-base font-semibold">Stay in the loop</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Events, workshops, and hub news, now and then.
            </p>
          </div>
          <FooterNewsletter />
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 md:grid-cols-5 md:px-6">
        {/* Brand */}
        <div className="flex flex-col gap-3">
          <Image
            src="/SuiHub_Symbol_Cloud.png"
            alt="SuiHub"
            width={110}
            height={34}
            className="brand-mark object-contain"
          />
          <p className="text-sm text-muted-foreground">
            The home of builders. Powered by <span className="text-primary font-semibold">Sui</span>.
          </p>
        </div>

        {/* Visit */}
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-sm font-medium text-foreground">Visit us</p>
          <a
            href="https://maps.google.com/?q=SuiHub+Athens"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-2 text-muted-foreground hover:text-foreground"
          >
            <MapPin className="mt-0.5 size-4 shrink-0" />
            SuiHub Athens, Greece
          </a>
          <p className="flex items-start gap-2 text-muted-foreground">
            <Clock className="mt-0.5 size-4 shrink-0" />
            Mon to Fri, 10:00 to 19:00
          </p>
          <a
            href="mailto:suihubathens@sui.io"
            className="flex items-start gap-2 text-muted-foreground hover:text-foreground"
          >
            <Mail className="mt-0.5 size-4 shrink-0" />
            suihubathens@sui.io
          </a>
        </div>

        {/* Explore */}
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-sm font-medium text-foreground">Explore</p>
          <Link href="/" className="text-muted-foreground hover:text-foreground">About</Link>
          <Link href="/events" className="text-muted-foreground hover:text-foreground">Events calendar</Link>
          <Link href="/reserve" className="text-muted-foreground hover:text-foreground">Visit us</Link>
          <Link href="/coworking?space=launchpad" className="text-muted-foreground hover:text-foreground">The Launchpad meeting room</Link>
          <Link href="/coworking" className="text-muted-foreground hover:text-foreground">Coworking</Link>
          <Link href="/guidelines" className="text-muted-foreground hover:text-foreground">Guidelines</Link>
          <Link href="/gallery" className="text-muted-foreground hover:text-foreground">Gallery</Link>
        </div>

        {/* SuiHub Athens */}
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-sm font-medium text-foreground">SuiHub Athens</p>
          <a
            href={X_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground"
          >
            X (@{X_HANDLE})
          </a>
          <a
            href="https://www.linkedin.com/company/suihub-athens/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground"
          >
            LinkedIn
          </a>
          <a
            href="https://t.me/suiandfriends"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground"
          >
            Telegram
          </a>
          <a
            href="mailto:suihubathens@sui.io"
            className="text-muted-foreground hover:text-foreground"
          >
            Contact us
          </a>
        </div>

        {/* About Sui */}
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-sm font-medium text-foreground">About Sui</p>
          <a
            href="https://sui.io"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground"
          >
            sui.io
          </a>
          <a
            href="https://x.com/SuiNetwork"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground"
          >
            X (@SuiNetwork)
          </a>
          <a
            href="https://discord.gg/sui"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground"
          >
            Discord
          </a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted-foreground md:px-6">
          © {new Date().getFullYear()} SuiHub Athens. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
