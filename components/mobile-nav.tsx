'use client'

import { usePathname } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { RequestEventButton } from '@/components/calendar/request-event-button'

const LINKS = [
  { href: '/', label: 'About' },
  { href: '/events', label: 'Events' },
  { href: '/reserve', label: 'Visit us' },
  { href: '/coworking', label: 'Coworking' },
  { href: '/guidelines', label: 'Guidelines' },
  { href: '/gallery', label: 'Gallery' },
]

export function MobileNav() {
  const pathname = usePathname()
  const isCurrent = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
  const [open, setOpen] = useState(false)

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((v) => !v)}
        className="flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-accent"
      >
        {open ? <X className="size-7" /> : <Menu className="size-7" />}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute left-0 right-0 top-full z-50 border-b border-border bg-card px-4 pb-6 pt-3">
            <nav className="flex flex-col gap-1">
              {LINKS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={isCurrent(href) ? 'page' : undefined}
                  className={`rounded-lg px-3 py-3.5 text-xl font-medium hover:text-foreground ${
                    isCurrent(href)
                      ? 'bg-foreground/[0.06] text-foreground'
                      : 'text-foreground/85 hover:bg-foreground/[0.06]'
                  }`}
                >
                  {label}
                </Link>
              ))}
              <div className="mt-3 px-3">
                <RequestEventButton className="h-12 w-full rounded-full text-lg font-semibold" />
              </div>
            </nav>
          </div>
        </>
      )}
    </div>
  )
}
