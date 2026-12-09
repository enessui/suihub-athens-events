'use client'

import { useEffect, useRef } from 'react'

/**
 * The routes into Athens. As the map comes up the screen each route draws
 * itself from its country towards the hub, one after another; once drawn, a
 * short light runs along every route towards Athens, constantly. Scroll
 * progress is written to one CSS variable (--p) on the group, so React never
 * re-renders on scroll.
 *
 * Without JavaScript or under reduced motion the routes are simply drawn and
 * the lights stay hidden.
 */
export function OriginsRoutes({ arcs }: { arcs: { key: string; d: string }[] }) {
  const ref = useRef<SVGGElement>(null)

  useEffect(() => {
    const g = ref.current
    const svg = g?.ownerSVGElement
    if (!g || !svg) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    g.dataset.live = '1'
    let frame = 0
    const update = () => {
      frame = 0
      const rect = svg.getBoundingClientRect()
      const vh = window.innerHeight
      // 0 when the map's top reaches the bottom of the screen, 1 once its
      // middle has risen to a third of the way down.
      const start = vh
      const end = vh / 3 - rect.height / 2
      const p = Math.min(1, Math.max(0, (start - rect.top) / (start - end)))
      g.style.setProperty('--p', p.toFixed(4))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const n = Math.max(arcs.length, 1)

  return (
    <g ref={ref} fill="none" className="origins-routes stroke-primary" strokeLinecap="round" style={{ ['--p' as string]: 1 }}>
      {arcs.map(({ key, d }, i) => (
        <g key={key} style={{ ['--i' as string]: (i / n).toFixed(4) }}>
          {/* the route, drawn from the country towards Athens */}
          <path d={d} pathLength={1} strokeWidth={1} strokeOpacity={0.45} className="origins-route" />
          {/* a light running along it */}
          <path d={d} pathLength={1} strokeWidth={2.2} className="origins-light" />
        </g>
      ))}
    </g>
  )
}
