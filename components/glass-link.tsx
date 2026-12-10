'use client'

import Link from 'next/link'
import type { PointerEvent, ReactNode } from 'react'

/**
 * A liquid glass pill link (styles: .liquid-glass in app/globals.css).
 * "clear" is frosted glass over whatever sits behind it; "tinted" is the
 * same glass filled with Sui blue, for the main action.
 */
export function GlassLink({
  href,
  tint = 'clear',
  external = false,
  className = '',
  children,
}: {
  href: string
  tint?: 'clear' | 'tinted'
  external?: boolean
  className?: string
  children: ReactNode
}) {
  // the highlight follows the pointer across the glass
  function track(e: PointerEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--lg-x', `${((e.clientX - r.left) / r.width) * 100}%`)
    e.currentTarget.style.setProperty('--lg-y', `${((e.clientY - r.top) / r.height) * 100}%`)
  }
  function reset(e: PointerEvent<HTMLElement>) {
    e.currentTarget.style.removeProperty('--lg-x')
    e.currentTarget.style.removeProperty('--lg-y')
  }

  const cls = `liquid-glass ${tint === 'tinted' ? 'liquid-glass-tinted' : ''} inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-[0.9375rem] font-semibold ${className}`

  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls} onPointerMove={track} onPointerLeave={reset}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls} onPointerMove={track} onPointerLeave={reset}>
      {children}
    </Link>
  )
}
