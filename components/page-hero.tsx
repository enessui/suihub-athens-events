import Image from 'next/image'
import type { ReactNode } from 'react'

/**
 * Dusk page opening: one of the hub's own photographs full-bleed, a slate
 * scrim behind the words on the left, and an optional glass pane on the
 * right for the page's live facts.
 */
export function PageHero({
  photo,
  photoPosition = '50% 50%',
  title,
  intro,
  children,
  aside,
}: {
  photo: string
  photoPosition?: string
  title: ReactNode
  intro?: ReactNode
  /** Actions or controls under the intro. */
  children?: ReactNode
  /** Content of the glass pane beside the head. */
  aside?: ReactNode
}) {
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10">
        <Image
          src={photo}
          alt=""
          fill
          priority
          sizes="100vw"
          className="dusk-drift object-cover saturate-[0.85]"
          style={{ objectPosition: photoPosition }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-paper)_0%,color-mix(in_oklab,var(--color-paper)_88%,transparent)_40%,color-mix(in_oklab,var(--color-paper)_45%,transparent)_72%,color-mix(in_oklab,var(--color-paper)_20%,transparent)_100%)] max-lg:bg-[linear-gradient(0deg,var(--color-paper)_0%,color-mix(in_oklab,var(--color-paper)_90%,transparent)_55%,color-mix(in_oklab,var(--color-paper)_60%,transparent)_100%)]" />
        <div className="absolute inset-x-0 -bottom-1 h-32 bg-linear-to-t from-background from-[4px] to-transparent" />
      </div>

      <div
        className={`mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-14 md:px-6 md:pb-20 md:pt-20 ${
          aside ? 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]' : ''
        }`}
      >
        <div className="min-w-0">
          <h1 className="max-w-[16ch] text-[clamp(2.5rem,3.8vw+1rem,4.25rem)] leading-[1.03]">{title}</h1>
          {intro && (
            <p className="mt-5 max-w-[48ch] text-pretty text-lg leading-relaxed text-(--color-ink-2)">{intro}</p>
          )}
          {children && <div className="mt-8">{children}</div>}
        </div>
        {aside && <div className="dusk-glass min-w-0 p-2 sm:p-3">{aside}</div>}
      </div>
    </section>
  )
}

/** A row in a glass pane: label on the left, value on the right. */
export function PaneRow({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 border-t border-foreground/[0.07] px-4 py-4 first:border-t-0">
      <span className="text-[0.9375rem] text-(--color-ink-2)">{label}</span>
      <span className="min-w-0 text-right text-[0.9375rem] font-medium text-foreground">{children}</span>
    </div>
  )
}

/** A titled band below the hero: heading on the left, content on the right. */
export function Band({ title, children, id }: { title: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="grid items-start gap-6 border-t border-border py-12 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12 md:py-16">
      <h2 className="text-[clamp(1.75rem,1.5vw+1rem,2.25rem)] leading-[1.1]">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}
