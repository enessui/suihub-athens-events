'use client'

import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { THEME_KEY, type Theme } from '@/lib/theme'
import { cn } from '@/lib/utils'

/**
 * Switch between the light and dark themes. The pick is remembered on this
 * device and overrides its own preference from then on.
 */
export function ThemeToggle({ className }: { className?: string }) {
  // Unknown until mounted: the theme is set on <html> before React runs.
  const [theme, setTheme] = useState<Theme | null>(null)

  useEffect(() => {
    const read = () => {
      const t: Theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
      setTheme(t)
      // Keep the phone's browser bar in step with the page.
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
        m.setAttribute('content', t === 'light' ? '#fbfaf8' : '#12141b')
      })
    }
    read()
    // Stay in step when the device flips and no pick has been made.
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])

  function toggle() {
    const next: Theme = theme === 'light' ? 'dark' : 'light'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      // Private mode: the switch still applies for this page view.
    }
  }

  const label = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-foreground/[0.06] hover:text-foreground',
        className,
      )}
    >
      {/* Before mount this shows the sun, the dark default's icon, so server and client agree. */}
      {theme === 'light' ? <Moon className="size-5" /> : <Sun className="size-5" />}
    </button>
  )
}
