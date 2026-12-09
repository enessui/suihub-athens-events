'use client'

import { useEffect, useRef, useState } from 'react'

export type TimelineItem = { date: string; text: string }

/**
 * Milestones as a ruled list: date on the left, what happened on the right.
 * Rows rise in once as they scroll into view; visible by default without JS
 * and still under reduced motion.
 */
export function AnimatedTimeline({ items }: { items: TimelineItem[] }) {
  const [armed, setArmed] = useState(false)
  const [visible, setVisible] = useState<boolean[]>(() => items.map(() => false))
  const refs = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setArmed(true)
    const observers: IntersectionObserver[] = []
    refs.current.forEach((el, i) => {
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisible((prev) => {
              if (prev[i]) return prev
              const next = [...prev]
              next[i] = true
              return next
            })
            obs.unobserve(el)
          }
        },
        { threshold: 0.35, rootMargin: '0px 0px -10% 0px' },
      )
      obs.observe(el)
      observers.push(obs)
    })
    return () => observers.forEach((o) => o.disconnect())
  }, [])

  const last = items.length - 1

  return (
    <ol className="mt-8 border-b border-border">
      {items.map((item, i) => {
        const hidden = armed && !visible[i]
        return (
          <li
            key={`${item.date}-${i}`}
            ref={(el) => {
              refs.current[i] = el
            }}
            className={`grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)] items-baseline gap-x-6 border-t border-border py-5 transition-[opacity,transform] duration-700 ease-out max-sm:grid-cols-1 max-sm:gap-y-1 ${
              hidden ? 'translate-y-3 opacity-0' : 'translate-y-0 opacity-100'
            }`}
            style={{ transitionDelay: `${Math.min(i * 80, 320)}ms` }}
          >
            <p className="flex items-center gap-2 text-sm font-medium tabular-nums text-primary">
              {i === last && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />}
              {item.date}
            </p>
            <p className="text-[0.9375rem] leading-relaxed text-(--color-ink-2)">{item.text}</p>
          </li>
        )
      })}
    </ol>
  )
}
