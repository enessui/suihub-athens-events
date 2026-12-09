import { MapPin } from 'lucide-react'

/** "Find us": the map darkened into the slate, with a link out to Google Maps. */
export function FindUs() {
  return (
    <section className="mt-16 border-t border-border pt-12 md:mt-20 md:pt-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h2 className="flex items-center gap-2.5 text-[clamp(1.75rem,1.5vw+1rem,2.25rem)] leading-tight">
          <MapPin className="size-6 text-primary" />
          Find us
        </h2>
        <a
          href="https://maps.google.com/?q=SuiHub+Athens"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground/[0.06] px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:bg-foreground/10"
        >
          <MapPin className="size-4" />
          Open in Google Maps
        </a>
      </div>
      <div className="overflow-hidden rounded-[var(--radius-card)] border border-border">
        <iframe
          title="SuiHub Athens location"
          src="https://www.google.com/maps?q=SuiHub%20Athens&output=embed"
          width="100%"
          height="360"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block w-full [filter:invert(0.9)_hue-rotate(180deg)_saturate(0.55)_brightness(0.9)]"
        />
      </div>
    </section>
  )
}
