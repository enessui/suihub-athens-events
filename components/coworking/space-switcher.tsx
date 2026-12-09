import Link from 'next/link'
import { cn } from '@/lib/utils'

export type Space = 'lounge' | 'launchpad'

const SPACES: { id: Space; label: string; caption: string; href: string }[] = [
  { id: 'lounge', label: 'Coworking Lounge', caption: 'Open desks, walk in', href: '/coworking' },
  { id: 'launchpad', label: 'The Launchpad', caption: 'Meeting room, 3rd floor', href: '/coworking?space=launchpad' },
]

/**
 * Choose between the two spaces: a ruled pair of tabs, the current one marked
 * with a dot. Plain links rather than client state, so each tab has its own
 * URL that can be shared and the back button works.
 */
export function SpaceSwitcher({ active }: { active: Space }) {
  return (
    <nav aria-label="Spaces" className="grid w-full max-w-md grid-cols-2 border-b border-border">
      {SPACES.map((s) => {
        const current = s.id === active
        return (
          <Link
            key={s.id}
            href={s.href}
            scroll={false}
            aria-current={current ? 'page' : undefined}
            className={cn(
              '-mb-px border-b-2 pb-3 pr-4 text-left transition-colors',
              current ? 'border-primary' : 'border-transparent hover:border-foreground/30',
            )}
          >
            <span className={cn('flex items-center gap-2 text-base font-semibold', current ? 'text-foreground' : 'text-(--color-ink-2)')}>
              {current && <span aria-hidden className="size-1.5 rounded-full bg-primary" />}
              {s.label}
            </span>
            <span className="mt-0.5 block text-sm text-muted-foreground">{s.caption}</span>
          </Link>
        )
      })}
    </nav>
  )
}
