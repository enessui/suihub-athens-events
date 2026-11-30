'use client'

import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'

import { ENTERED_KEY } from '@/lib/hub-entrance'

const LEAVE_MS = 1100

/**
 * Full-screen building exterior shown on the home page. "Step inside" zooms
 * toward the front doors and fades into the rest of the site.
 */
export function HubEntrance() {
  const [state, setState] = useState<'outside' | 'entering' | 'inside'>('outside')

  useEffect(() => {
    let entered = !!document.documentElement.dataset.entered
    try {
      entered ||= !!sessionStorage.getItem(ENTERED_KEY)
    } catch {}
    if (entered) setState('inside')
  }, [])

  function enter() {
    try {
      sessionStorage.setItem(ENTERED_KEY, '1')
    } catch {}
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setState('entering')
    window.setTimeout(() => {
      document.documentElement.dataset.entered = '1'
      setState('inside')
      window.scrollTo(0, 0)
    }, reduce ? 250 : LEAVE_MS)
  }

  if (state === 'inside') return null
  const entering = state === 'entering'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to SuiHub Athens"
      data-state={state}
      className="hub-entrance fixed inset-0 z-[200] overflow-hidden bg-[#030F1C] font-sans text-white"
    >
      <style>{CSS}</style>

      <div className="hub-entrance-photo absolute inset-0">
        <Image
          src="/hub/hub-exterior.jpg"
          alt="The SuiHub Athens building at night"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_62%]"
        />
      </div>

      {/* Darken the edges so the text reads over the photo */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#030F1C] via-[#030F1C]/35 to-[#030F1C]/50" />

      <div className="hub-entrance-copy relative flex h-full flex-col items-center justify-between px-6 pb-[max(3rem,env(safe-area-inset-bottom))] pt-10 text-center md:pb-16 md:pt-14">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/SuiHub_Symbol_Cloud.png" alt="" className="h-16 w-auto object-contain md:h-20" />

        <div className="flex flex-col items-center">
          <p className="text-xl font-semibold uppercase tracking-[0.25em] text-white/80 md:text-3xl">
            Welcome to
          </p>
          <h1 className="mt-4 text-5xl font-bold leading-none tracking-tight md:text-7xl">
            SuiHub <span className="text-[#4DA2FF]">Athens</span>
          </h1>
          <p className="mt-4 max-w-md text-base text-white/80 md:text-lg">
            The home for builders. Powered by Sui.
          </p>
          <button
            type="button"
            autoFocus
            onClick={enter}
            disabled={entering}
            className="hub-entrance-cta group mt-8 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-semibold text-[#030F1C] shadow-[0_0_40px_rgba(77,162,255,0.45)] transition hover:bg-[#4DA2FF] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#4DA2FF]/60 md:text-lg"
          >
            Step inside
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  )
}

const CSS = `
  /* Lock the page behind the entrance until the visitor steps inside */
  html:not([data-entered]):has(.hub-entrance) { overflow: hidden; }
  html[data-entered] .hub-entrance[data-state="outside"] { display: none; }

  @keyframes hubPulse {
    0% { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.55), 0 0 40px rgba(77, 162, 255, 0.45); }
    70%, 100% { box-shadow: 0 0 0 18px rgba(255, 255, 255, 0), 0 0 40px rgba(77, 162, 255, 0.45); }
  }
  @keyframes hubSettle { from { transform: scale(1.08); } to { transform: scale(1); } }

  .hub-entrance { transition: opacity 500ms ease 600ms; }
  .hub-entrance-photo {
    transform-origin: 62% 80%; /* the front doors */
    animation: hubSettle 2.4s cubic-bezier(.2,.7,.2,1) both;
    transition: transform 1100ms cubic-bezier(.6,0,.3,1), filter 1100ms ease;
  }
  .hub-entrance-copy { transition: opacity 350ms ease, transform 350ms ease; }
  .hub-entrance-cta { animation: hubPulse 2.4s ease-out 1.2s infinite; }

  .hub-entrance[data-state="entering"] { opacity: 0; pointer-events: none; }
  .hub-entrance[data-state="entering"] .hub-entrance-photo { transform: scale(2.4); filter: brightness(1.6) blur(2px); }
  .hub-entrance[data-state="entering"] .hub-entrance-copy { opacity: 0; transform: translateY(12px); }

  @media (prefers-reduced-motion: reduce) {
    .hub-entrance-photo, .hub-entrance-cta { animation: none; }
    .hub-entrance { transition: opacity 250ms ease; }
    .hub-entrance[data-state="entering"] .hub-entrance-photo { transform: none; filter: none; }
  }
`
