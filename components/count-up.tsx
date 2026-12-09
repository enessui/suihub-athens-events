'use client'

import { useEffect, useRef, useState } from 'react'

const DURATION_MS = 1800

/** Splits "3,300+" into "", 3300, "+" and remembers whether it was grouped. */
function parse(value: string) {
  const m = value.match(/^(\D*)([\d.,]+)(.*)$/)
  if (!m) return null
  const digits = m[2].replace(/,/g, '')
  const target = Number(digits)
  if (!Number.isFinite(target)) return null
  const decimals = digits.includes('.') ? digits.split('.')[1].length : 0
  return { prefix: m[1], target, suffix: m[3], grouped: m[2].includes(','), decimals }
}

/**
 * A figure that counts up from 0 on every page load, once it is on screen and
 * the visitor has stepped past the entrance. Values that are not a number
 * ("Soon") are shown as they are.
 *
 * Screen readers always get the real figure. With scripting off (no
 * data-theme on <html>, see lib/theme.ts) the real figure is what shows; with
 * it on, the counter starts at 0 from the first paint, so it never flashes the
 * final number first. Under reduced motion it shows the figure at once.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const parsed = parse(value)
  const [n, setN] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!parsed) return
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(parsed.target)
      return
    }

    let frame = 0
    let started = false
    const root = document.documentElement
    // The home page opens on the entrance; count only once it is gone.
    const pastEntrance = () => !document.querySelector('.hub-entrance') || !!root.dataset.entered
    let inView = false

    const run = () => {
      if (started || !inView || !pastEntrance()) return
      started = true
      const t0 = performance.now()
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / DURATION_MS)
        const eased = 1 - Math.pow(1 - t, 3) // ease out: quick start, gentle landing
        setN(parsed.target * eased)
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      run()
    })
    io.observe(el)
    const mo = new MutationObserver(run)
    mo.observe(root, { attributes: true, attributeFilter: ['data-entered'] })

    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      mo.disconnect()
    }
    // parsed is derived from value; re-run only when the figure itself changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  if (!parsed) return <span className={className}>{value}</span>

  const shown = n.toLocaleString('en-US', {
    useGrouping: parsed.grouped,
    minimumFractionDigits: parsed.decimals,
    maximumFractionDigits: parsed.decimals,
  })

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="count-up-final">{value}</span>
      <span aria-hidden className="count-up-live">
        {parsed.prefix}
        {shown}
        {parsed.suffix}
      </span>
    </span>
  )
}
