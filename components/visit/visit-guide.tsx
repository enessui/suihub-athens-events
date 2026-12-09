'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  ImageIcon,
  MapPin,
  Navigation,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  X,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { OpenStatus } from '@/components/coworking/open-status'
import { PhotoPicker } from '@/components/visit/photo-picker'
import { updateVisitGuide } from '@/app/reserve/actions'
import { DEFAULT_VISIT_GUIDE, mapsQuery, type VisitGuide } from '@/lib/visit-guide'

type ListKey = 'findingUs' | 'floors' | 'uses' | 'tips'
type Item<K extends ListKey> = VisitGuide[K][number]

const BLANK = {
  floors: { level: '', name: '', note: '' },
  uses: { image: DEFAULT_VISIT_GUIDE.uses[0].image, title: '', text: '', cta: '', href: '' },
  tips: { title: '', text: '', linkLabel: '', href: '' },
} satisfies { [K in Exclude<ListKey, 'findingUs'>]: Item<K> }

function SectionTitle({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <h2 className="mb-6 flex items-center gap-2.5 text-[clamp(1.75rem,1.5vw+1rem,2.25rem)] leading-tight">
      <Icon className="size-6 shrink-0 text-primary" />
      {children}
    </h2>
  )
}

function Photo({
  src,
  alt,
  sizes,
  priority,
  className,
  editing,
  onChange,
}: {
  src: string
  alt: string
  sizes: string
  priority?: boolean
  className: string
  editing: boolean
  onChange: () => void
}) {
  return (
    <div className={`relative overflow-hidden bg-(--color-paper-2) ${className}`}>
      <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
      {editing && (
        <button
          type="button"
          onClick={onChange}
          className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-semibold shadow-sm transition-colors hover:bg-background"
        >
          <ImageIcon className="size-3.5" />
          Change photo
        </button>
      )}
    </div>
  )
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <Button type="button" variant="ghost" size="icon" className="shrink-0" aria-label={label} onClick={onClick}>
      <Trash2 className="size-4 text-destructive" />
    </Button>
  )
}

export function VisitGuideView({
  guide: initial,
  hours,
  isAdmin,
  galleryPhotos,
}: {
  guide: VisitGuide
  hours: { weekdays: string; note: string }
  isAdmin: boolean
  /** Only sent to admins, for the photo picker. */
  galleryPhotos: string[]
}) {
  const [guide, setGuide] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const [editing, setEditing] = useState(false)
  const [picking, setPicking] = useState<{ current: string; apply: (src: string) => void } | null>(null)
  const [isPending, startTransition] = useTransition()

  const g = editing ? draft : guide
  const query = encodeURIComponent(mapsQuery(g))

  function set<K extends keyof VisitGuide>(key: K, value: VisitGuide[K]) {
    setDraft((d) => ({ ...d, [key]: value }))
  }
  function setItem<K extends ListKey>(key: K, i: number, part: Partial<Item<K>>) {
    setDraft((d) => ({
      ...d,
      [key]: (d[key] as Item<K>[]).map((x, j) => (j === i ? { ...x, ...part } : x)),
    }))
  }
  function removeItem(key: ListKey, i: number) {
    setDraft((d) => ({ ...d, [key]: (d[key] as unknown[]).filter((_, j) => j !== i) }))
  }
  function addItem<K extends Exclude<ListKey, 'findingUs'>>(key: K) {
    setDraft((d) => ({ ...d, [key]: [...(d[key] as Item<K>[]), { ...BLANK[key] }] }))
  }
  function pickPhoto(current: string, apply: (src: string) => void) {
    setPicking({ current, apply })
  }

  function save() {
    startTransition(async () => {
      const result = await updateVisitGuide(draft)
      if (result.error || !result.guide) {
        toast.error(result.error ?? 'Could not save')
        return
      }
      // Show what was actually stored (empty rows dropped, unsafe links removed).
      setGuide(result.guide)
      setDraft(result.guide)
      setEditing(false)
      toast.success('Visitor guide updated')
    })
  }

  return (
    <>
      {isAdmin && (
        <div className="sticky top-2 z-20 mx-auto flex max-w-6xl flex-wrap items-center justify-end gap-2 px-4 pt-4 md:px-6">
          {editing ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDraft(DEFAULT_VISIT_GUIDE)}
                disabled={isPending}
                title="Fill in the original text and photos (nothing is saved until you press Save)"
              >
                <RotateCcw className="size-4" /> Restore defaults
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDraft(guide)
                  setEditing(false)
                }}
                disabled={isPending}
              >
                <X className="size-4" /> Cancel
              </Button>
              <Button size="sm" onClick={save} disabled={isPending}>
                <Save className="size-4" /> {isPending ? 'Saving…' : 'Save'}
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setDraft(guide)
                setEditing(true)
              }}
            >
              <Pencil className="size-4" /> Edit guide
            </Button>
          )}
        </div>
      )}

      {/* Hero: the guide's own photograph, the facts a visitor needs in glass */}
      <section className="relative isolate -mt-px overflow-hidden">
        <Photo
          src={g.heroImage}
          alt="SuiHub Athens"
          priority
          sizes="100vw"
          className="!absolute inset-0 -z-10 [&_img]:saturate-[0.85]"
          editing={editing}
          onChange={() => pickPhoto(draft.heroImage, (src) => set('heroImage', src))}
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--color-paper)_0%,color-mix(in_oklab,var(--color-paper)_88%,transparent)_40%,color-mix(in_oklab,var(--color-paper)_45%,transparent)_72%,color-mix(in_oklab,var(--color-paper)_20%,transparent)_100%)] max-lg:bg-[linear-gradient(0deg,var(--color-paper)_0%,color-mix(in_oklab,var(--color-paper)_90%,transparent)_55%,color-mix(in_oklab,var(--color-paper)_60%,transparent)_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -bottom-1 -z-10 h-32 bg-linear-to-t from-background from-[4px] to-transparent" />

        <div className="pointer-events-none mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-14 md:px-6 md:pb-20 md:pt-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] [&>*]:pointer-events-auto">
          <div className="min-w-0">
            {editing ? (
              <div className="grid gap-2">
                <Input
                  aria-label="Title"
                  value={draft.title}
                  onChange={(e) => set('title', e.target.value)}
                  className="h-auto py-2 text-2xl font-bold md:text-2xl"
                />
                <Textarea aria-label="Intro" value={draft.intro} onChange={(e) => set('intro', e.target.value)} rows={3} />
              </div>
            ) : (
              <>
                <h1 className="max-w-[16ch] text-[clamp(2.5rem,3.8vw+1rem,4.25rem)] leading-[1.03]">{g.title}</h1>
                {g.intro && <p className="mt-5 max-w-[48ch] text-pretty text-lg leading-relaxed text-(--color-ink-2)">{g.intro}</p>}
              </>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${query}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-[0.9375rem] font-semibold transition-colors bg-primary text-primary-foreground hover:bg-(--color-signal-hi)"
              >
                <Navigation className="size-4" />
                Get directions
              </a>
              <a
                href={`https://maps.google.com/?q=${query}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-[0.9375rem] font-semibold transition-colors bg-foreground/[0.06] text-foreground hover:bg-foreground/10"
              >
                <MapPin className="size-4" />
                Open in Google Maps
              </a>
            </div>
          </div>

          {/* Opening hours */}
          <div className="dusk-glass min-w-0 p-2 sm:p-3">
            <p className="flex items-center gap-2 px-4 pb-3 pt-3 text-sm font-medium text-(--color-ink-2)">
              <Clock className="size-4 text-primary" />
              Opening hours
            </p>
            <div className="flex items-center justify-between gap-6 border-t border-foreground/[0.07] px-4 py-4">
              <span className="text-[0.9375rem] text-(--color-ink-2)">Right now</span>
              <OpenStatus />
            </div>
            <div className="border-t border-foreground/[0.07] px-4 py-4">
              <p className="font-heading text-xl leading-snug tabular-nums">{hours.weekdays}</p>
              <p className="mt-2 text-sm text-(--color-ink-2)">{hours.note}</p>
              {editing && (
                <p className="mt-3 rounded-lg bg-foreground/[0.06] px-3 py-2 text-xs text-muted-foreground">
                  Hours come from the{' '}
                  <Link href="/coworking" className="font-medium text-primary hover:underline">
                    coworking page
                  </Link>
                  ; edit them there.
                </p>
              )}
            </div>
            {(g.address || editing) && (
              <div className="border-t border-foreground/[0.07] px-4 py-4">
                {editing ? (
                  <div className="grid gap-1.5">
                    <label htmlFor="guide-address" className="text-sm font-medium">
                      Street address (optional; used for the map and directions)
                    </label>
                    <Input
                      id="guide-address"
                      value={draft.address}
                      placeholder="e.g. Street name 12, Athens 105 xx"
                      onChange={(e) => set('address', e.target.value)}
                    />
                  </div>
                ) : (
                  <p className="flex items-start gap-2 text-[0.9375rem] font-medium">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                    {g.address}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pb-16 md:px-6 md:pb-24">
        <Link
          href="/events"
          className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to events
        </Link>

        {/* Finding us: the way in, then the map */}
        <section className="border-t border-border py-12 md:py-16">
          <SectionTitle icon={MapPin}>Finding us</SectionTitle>
          {g.findingUs.length > 0 && (
            <div className="mb-6 grid gap-3 sm:grid-cols-2">
              {g.findingUs.map((p, i) => (
                <figure key={i} className="min-w-0">
                  <Photo
                    src={p.image}
                    alt={p.caption || 'SuiHub Athens'}
                    sizes="(max-width: 640px) 100vw, 560px"
                    className="aspect-[4/3] rounded-[var(--radius-card)]"
                    editing={editing}
                    onChange={() => pickPhoto(p.image, (src) => setItem('findingUs', i, { image: src }))}
                  />
                  {editing ? (
                    <Input
                      aria-label="Caption"
                      className="mt-2"
                      value={p.caption}
                      onChange={(e) => setItem('findingUs', i, { caption: e.target.value })}
                    />
                  ) : (
                    p.caption && <figcaption className="mt-3 text-[0.9375rem] text-(--color-ink-2)">{p.caption}</figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-border">
            <iframe
              title="SuiHub Athens on Google Maps"
              src={`https://www.google.com/maps?q=${query}&output=embed`}
              width="100%"
              height="340"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block w-full [filter:invert(0.9)_hue-rotate(180deg)_saturate(0.55)_brightness(0.9)]"
            />
          </div>
        </section>

        {/* Inside the building: the floors as a ruled list beside the sign */}
        <section className="grid items-start gap-10 border-t border-border py-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 md:py-16">
          <Photo
            src={g.floorsImage}
            alt="Floor sign"
            sizes="(max-width: 768px) 100vw, 460px"
            className="aspect-[4/3] rounded-[var(--radius-card)]"
            editing={editing}
            onChange={() => pickPhoto(draft.floorsImage, (src) => set('floorsImage', src))}
          />
          <div className="min-w-0">
            <SectionTitle icon={Building2}>Inside the building</SectionTitle>
            {editing ? (
              <div className="flex flex-col gap-3">
                {draft.floors.map((f, i) => (
                  <div key={i} className="flex items-start gap-2 rounded-lg border border-border p-2">
                    <div className="grid flex-1 gap-1.5">
                      <Input aria-label="Floor" placeholder="Floor, e.g. 2nd floor" value={f.level} onChange={(e) => setItem('floors', i, { level: e.target.value })} />
                      <Input aria-label="Name" placeholder="Name" value={f.name} onChange={(e) => setItem('floors', i, { name: e.target.value })} />
                      <Input aria-label="Description" placeholder="Short description" value={f.note} onChange={(e) => setItem('floors', i, { note: e.target.value })} />
                    </div>
                    <RemoveButton label="Remove floor" onClick={() => removeItem('floors', i)} />
                  </div>
                ))}
                <Button variant="outline" size="sm" className="self-start" onClick={() => addItem('floors')}>
                  <Plus className="size-4" /> Add floor
                </Button>
              </div>
            ) : (
              <ul className="border-b border-border">
                {g.floors.map((f, i) => (
                  <li key={i} className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] items-baseline gap-x-6 border-t border-border py-4">
                    <p className="text-sm font-medium text-primary">{f.level}</p>
                    <div>
                      <p className="font-medium">{f.name}</p>
                      {f.note && <p className="mt-0.5 text-[0.9375rem] text-(--color-ink-2)">{f.note}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* What you can do */}
        <section className="border-t border-border py-12 md:py-16">
          <SectionTitle icon={Sparkles}>What you can do here</SectionTitle>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {g.uses.map((u, i) => {
              const photo = (
                <Photo
                  src={u.image}
                  alt=""
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                  className="aspect-[4/3] rounded-[var(--radius-card)]"
                  editing={editing}
                  onChange={() => pickPhoto(u.image, (src) => setItem('uses', i, { image: src }))}
                />
              )
              const card = 'group flex min-w-0 flex-col'

              if (editing) {
                return (
                  <div key={i} className={card}>
                    {photo}
                    <div className="flex flex-1 flex-col gap-1.5 pt-3">
                      <Input aria-label="Title" placeholder="Title" value={u.title} onChange={(e) => setItem('uses', i, { title: e.target.value })} />
                      <Textarea aria-label="Text" placeholder="One or two sentences" rows={2} value={u.text} onChange={(e) => setItem('uses', i, { text: e.target.value })} />
                      <Input aria-label="Link text" placeholder="Link text (optional)" value={u.cta} onChange={(e) => setItem('uses', i, { cta: e.target.value })} />
                      <Input aria-label="Link" placeholder="Link, e.g. /events" value={u.href} onChange={(e) => setItem('uses', i, { href: e.target.value })} />
                      <Button variant="ghost" size="sm" className="self-end text-destructive" onClick={() => removeItem('uses', i)}>
                        <Trash2 className="size-4" /> Remove card
                      </Button>
                    </div>
                  </div>
                )
              }

              const body = (
                <>
                  {photo}
                  <div className="flex flex-1 flex-col pt-4">
                    <h3 className="text-xl leading-snug transition-colors group-hover:text-primary">{u.title}</h3>
                    {u.text && <p className="mt-2 flex-1 text-[0.9375rem] leading-relaxed text-(--color-ink-2)">{u.text}</p>}
                    {u.href && u.cta && (
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                        {u.cta}
                        <ArrowRight className="size-4" />
                      </span>
                    )}
                  </div>
                </>
              )
              return u.href ? (
                <Link key={i} href={u.href} className={card}>
                  {body}
                </Link>
              ) : (
                <div key={i} className={card}>
                  {body}
                </div>
              )
            })}
            {editing && (
              <button
                type="button"
                onClick={() => addItem('uses')}
                className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border-2 border-dashed border-border text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                <Plus className="size-5" /> Add card
              </button>
            )}
          </div>
        </section>

        {/* Before you come: handed over on a bone well */}
        {editing ? (
          <section className="border-t border-border py-12 md:py-16">
            <SectionTitle icon={CheckCircle2}>Before you come</SectionTitle>
            <div className="flex flex-col gap-3">
              {draft.tips.map((t, i) => (
                <div key={i} className="flex items-start gap-2 rounded-lg border border-border bg-card p-2">
                  <div className="grid flex-1 gap-1.5 sm:grid-cols-2">
                    <Input aria-label="Tip title" placeholder="Bold lead, e.g. Bring your laptop." value={t.title} onChange={(e) => setItem('tips', i, { title: e.target.value })} />
                    <Input aria-label="Tip text" placeholder="Rest of the sentence" value={t.text} onChange={(e) => setItem('tips', i, { text: e.target.value })} />
                    <Input aria-label="Link text" placeholder="Link text (optional)" value={t.linkLabel} onChange={(e) => setItem('tips', i, { linkLabel: e.target.value })} />
                    <Input aria-label="Link" placeholder="Link, e.g. /guidelines or mailto:…" value={t.href} onChange={(e) => setItem('tips', i, { href: e.target.value })} />
                  </div>
                  <RemoveButton label="Remove tip" onClick={() => removeItem('tips', i)} />
                </div>
              ))}
              <Button variant="outline" size="sm" className="self-start" onClick={() => addItem('tips')}>
                <Plus className="size-4" /> Add tip
              </Button>
            </div>
          </section>
        ) : g.tips.length > 0 && (
          <section className="mt-4 grid items-start gap-8 rounded-[var(--radius-card)] bg-(--color-well) p-6 text-(--color-well-ink) md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12 md:p-10">
            <h2 className="flex items-center gap-2.5 text-[clamp(1.75rem,1.5vw+1rem,2.25rem)] leading-tight">
              <CheckCircle2 className="size-6 shrink-0" />
              Before you come
            </h2>
            <ul className="min-w-0 border-b border-(--color-well-ink)/15">
              {g.tips.map((t, i) => (
                <li key={i} className="border-t border-(--color-well-ink)/15 py-4 text-[0.9375rem] leading-relaxed">
                  {t.title && <span className="font-semibold">{t.title}</span>} {t.text}{' '}
                  {t.href && (
                    <a href={t.href} className="font-semibold underline decoration-(--color-well-ink)/30 underline-offset-4 hover:decoration-(--color-well-ink)">
                      {t.linkLabel}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <PhotoPicker
        open={picking !== null}
        current={picking?.current ?? ''}
        galleryPhotos={galleryPhotos}
        onPick={(src) => {
          picking?.apply(src)
          setPicking(null)
        }}
        onClose={() => setPicking(null)}
      />
    </>
  )
}
