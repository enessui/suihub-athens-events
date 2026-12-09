'use client'

import { useState } from 'react'
import { Play } from 'lucide-react'

/**
 * A YouTube video that costs nothing until it is wanted: a thumbnail and a
 * play button, swapped for the real player (about 1 MB of YouTube's scripts)
 * only when clicked.
 */
export function YouTubeFacade({ embedUrl, title }: { embedUrl: string; title: string }) {
  const [playing, setPlaying] = useState(false)
  const id = embedUrl.split('/embed/')[1]?.split(/[?&]/)[0] ?? ''

  if (playing) {
    return (
      <iframe
        className="h-full w-full"
        src={`${embedUrl}?autoplay=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play video: ${title}`}
      className="group relative block h-full w-full overflow-hidden bg-(--color-shade) focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--color-focus)"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-105 md:size-20">
          <Play className="ml-1 size-7 fill-current md:size-8" />
        </span>
      </span>
    </button>
  )
}
