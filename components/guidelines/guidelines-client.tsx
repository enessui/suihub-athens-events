'use client'

import { useState, useTransition } from 'react'
import { Mail, MapPin, Pencil, Plus, Send, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { RichTextEditor } from './rich-text-editor'
import { updateGuidelines } from '@/app/guidelines/actions'
import { type GuidelinesContent } from '@/lib/guidelines'

export function GuidelinesClient({
  content,
  isAdmin,
}: {
  content: GuidelinesContent
  isAdmin: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<GuidelinesContent>(content)
  const [isPending, startTransition] = useTransition()

  function set<K extends keyof GuidelinesContent>(key: K, value: GuidelinesContent[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  function setListItem(key: 'requestSteps' | 'eventTypes' | 'requirementsSteps' | 'coorganiserSteps', index: number, value: string) {
    setDraft((prev) => {
      const list = [...prev[key]]
      list[index] = value
      return { ...prev, [key]: list }
    })
  }

  function addListItem(key: 'requestSteps' | 'eventTypes' | 'requirementsSteps' | 'coorganiserSteps') {
    setDraft((prev) => ({ ...prev, [key]: [...prev[key], ''] }))
  }

  function removeListItem(key: 'requestSteps' | 'eventTypes' | 'requirementsSteps' | 'coorganiserSteps', index: number) {
    setDraft((prev) => ({ ...prev, [key]: prev[key].filter((_, i) => i !== index) }))
  }

  function setRuleValue(index: number, field: 'label' | 'value', value: string) {
    setDraft((prev) => {
      const rules = prev.spaceRules.map((r, i) => (i === index ? { ...r, [field]: value } : r))
      return { ...prev, spaceRules: rules }
    })
  }

  function addRule() {
    setDraft((prev) => ({ ...prev, spaceRules: [...prev.spaceRules, { label: '', value: '' }] }))
  }

  function removeRule(index: number) {
    setDraft((prev) => ({ ...prev, spaceRules: prev.spaceRules.filter((_, i) => i !== index) }))
  }

  function cancel() {
    setDraft(content)
    setEditing(false)
  }

  function save() {
    startTransition(async () => {
      const result = await updateGuidelines(draft)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Guidelines updated')
        setEditing(false)
      }
    })
  }

  const d = editing ? draft : content

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-16">
      {/* Contents and contact, held beside the document */}
      <aside className="min-w-0 lg:sticky lg:top-8">
        <nav aria-label="On this page">
          <ol className="border-b border-border max-lg:hidden">
            {SECTIONS.map((t) => (
              <li key={t} className="border-t border-border">
                <a href={`#${slug(t)}`} className="block py-2.5 text-[0.9375rem] text-(--color-ink-2) transition-colors hover:text-foreground">
                  {t}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex flex-col gap-2.5 text-[0.9375rem] text-(--color-ink-2) max-lg:flex-row max-lg:flex-wrap max-lg:gap-x-6 lg:mt-8">
          <a href="mailto:suihubathens@sui.io" className="flex items-center gap-2 transition-colors hover:text-foreground"><Mail className="size-4 text-primary" />suihubathens@sui.io</a>
          <span className="flex items-center gap-2"><Send className="size-4 text-primary" />@suihubeu</span>
          <span className="flex items-center gap-2"><MapPin className="size-4 text-primary" />Agiou Markou 22, Athens</span>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">

      {/* Admin toolbar */}
      {isAdmin && (
        <div className="mb-8 flex items-center gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 px-4 py-3">
          <Pencil className="size-4 text-primary" />
          <span className="text-sm text-primary font-medium flex-1">Admin · you can edit this page</span>
          {editing ? (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={cancel} disabled={isPending}>Cancel</Button>
              <Button size="sm" onClick={save} disabled={isPending}>{isPending ? 'Saving…' : 'Save changes'}</Button>
            </div>
          ) : (
            <Button size="sm" onClick={() => setEditing(true)}>
              <Pencil className="size-4" />
              Edit
            </Button>
          )}
        </div>
      )}

      {/* Purpose */}
      <Section title="Purpose of the space">
        {editing ? (
          <RichTextEditor value={draft.purpose} onChange={(v) => set('purpose', v)} rows={3} />
        ) : (
          <p className="max-w-[64ch] text-lg leading-relaxed text-(--color-ink-2) [&_strong]:font-semibold [&_strong]:text-foreground [&_em]:italic [&_u]:underline" dangerouslySetInnerHTML={{ __html: d.purpose }} />
        )}
      </Section>

      {/* Event request process */}
      <Section title="Event request process">
        <ol className="border-b border-border">
          {d.requestSteps.map((step, i) => (
            <li key={i} className="flex items-start gap-4 border-t border-border py-4">
              <span className="w-6 shrink-0 font-heading text-lg leading-6 tabular-nums text-primary">{i + 1}</span>
              {editing ? (
                <div className="flex flex-1 gap-2">
                  <div className="flex-1"><RichTextEditor value={draft.requestSteps[i]} onChange={(v) => setListItem('requestSteps', i, v)} rows={2} /></div>
                  <Button variant="ghost" size="icon" onClick={() => removeListItem('requestSteps', i)}><Trash2 className="size-4 text-destructive" /></Button>
                </div>
              ) : (
                <span className="text-[0.9375rem] leading-relaxed text-(--color-ink-2) [&_strong]:font-semibold [&_strong]:text-foreground [&_em]:italic [&_u]:underline" dangerouslySetInnerHTML={{ __html: step }} />
              )}
            </li>
          ))}
        </ol>
        {editing && (
          <Button variant="outline" size="sm" className="mt-2 w-fit" onClick={() => addListItem('requestSteps')}>
            <Plus className="size-4" /> Add step
          </Button>
        )}
      </Section>

      {/* Event types */}
      <Section title="Event types we support">
        {editing ? (
          <div className="flex flex-col gap-2">
            {draft.eventTypes.map((type, i) => (
              <div key={i} className="flex gap-2">
                <Input value={type} onChange={(e) => setListItem('eventTypes', i, e.target.value)} className="max-w-xs" />
                <Button variant="ghost" size="icon" onClick={() => removeListItem('eventTypes', i)}><Trash2 className="size-4 text-destructive" /></Button>
              </div>
            ))}
            <Button variant="outline" size="sm" className="mt-1 w-fit" onClick={() => addListItem('eventTypes')}>
              <Plus className="size-4" /> Add type
            </Button>
            <div className="mt-2">
              <p className="mb-1 text-xs text-muted-foreground">Note text</p>
              <Input value={draft.eventTypesNote} onChange={(e) => set('eventTypesNote', e.target.value)} />
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {d.eventTypes.map((type) => (
                <span key={type} className="inline-flex min-h-9 items-center rounded-full bg-foreground/[0.06] px-4 text-[0.9375rem]">{type}</span>
              ))}
            </div>
            <p className="mt-5 max-w-[64ch] border-l-2 border-(--color-accent-2) pl-4 text-[0.9375rem] leading-relaxed text-(--color-ink-2)">
              <strong className="text-foreground">Note:</strong> {d.eventTypesNote}
            </p>
          </>
        )}
      </Section>

      {/* Space use rules */}
      <Section title="Space use rules">
        <ul className="border-b border-border">
          {d.spaceRules.map((rule, i) => (
            <li key={i} className={`border-t border-border py-4 text-[0.9375rem] ${editing ? 'flex flex-col gap-2' : 'grid gap-1 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:gap-6'}`}>
              {editing ? (
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2 items-center">
                    <Input placeholder="Label" value={draft.spaceRules[i].label} onChange={(e) => setRuleValue(i, 'label', e.target.value)} className="max-w-[180px] font-medium" />
                    <Button variant="ghost" size="icon" onClick={() => removeRule(i)}><Trash2 className="size-4 text-destructive" /></Button>
                  </div>
                  <RichTextEditor value={draft.spaceRules[i].value} onChange={(v) => setRuleValue(i, 'value', v)} rows={2} />
                </div>
              ) : (
                <>
                  <span className="font-medium text-foreground">{rule.label}</span>
                  <span className="text-[0.9375rem] leading-relaxed text-(--color-ink-2) [&_strong]:font-semibold [&_strong]:text-foreground [&_em]:italic [&_u]:underline" dangerouslySetInnerHTML={{ __html: rule.value }} />
                </>
              )}
            </li>
          ))}
        </ul>
        {editing && (
          <Button variant="outline" size="sm" className="mt-2 w-fit" onClick={addRule}>
            <Plus className="size-4" /> Add rule
          </Button>
        )}
      </Section>

      {/* Requirements & cost */}
      <Section title="Requirements & cost">
        {editing ? (
          <div className="mb-3"><RichTextEditor value={draft.requirementsIntro} onChange={(v) => set('requirementsIntro', v)} rows={2} /></div>
        ) : (
          <p className="mb-4 max-w-[64ch] text-[0.9375rem] leading-relaxed text-(--color-ink-2) [&_strong]:font-semibold [&_strong]:text-foreground [&_em]:italic [&_u]:underline" dangerouslySetInnerHTML={{ __html: d.requirementsIntro }} />
        )}
        <ol className="border-b border-border">
          {d.requirementsSteps.map((step, i) => (
            <li key={i} className="flex items-start gap-4 border-t border-border py-4">
              <span className="w-6 shrink-0 font-heading text-lg leading-6 tabular-nums text-primary">{i + 1}</span>
              {editing ? (
                <div className="flex flex-1 gap-2">
                  <div className="flex-1"><RichTextEditor value={draft.requirementsSteps[i]} onChange={(v) => setListItem('requirementsSteps', i, v)} rows={2} /></div>
                  <Button variant="ghost" size="icon" onClick={() => removeListItem('requirementsSteps', i)}><Trash2 className="size-4 text-destructive" /></Button>
                </div>
              ) : (
                <span className="text-[0.9375rem] leading-relaxed text-(--color-ink-2) [&_strong]:font-semibold [&_strong]:text-foreground [&_em]:italic [&_u]:underline" dangerouslySetInnerHTML={{ __html: step }} />
              )}
            </li>
          ))}
        </ol>
        {editing && (
          <Button variant="outline" size="sm" className="mt-2 w-fit" onClick={() => addListItem('requirementsSteps')}>
            <Plus className="size-4" /> Add step
          </Button>
        )}
      </Section>

      {/* Co-organiser responsibilities */}
      <Section title="Co-organiser responsibilities">
        <ol className="border-b border-border">
          {d.coorganiserSteps.map((step, i) => (
            <li key={i} className="flex items-start gap-4 border-t border-border py-4">
              <span className="w-6 shrink-0 font-heading text-lg leading-6 tabular-nums text-primary">{i + 1}</span>
              {editing ? (
                <div className="flex flex-1 gap-2">
                  <Input className="flex-1" value={draft.coorganiserSteps[i]} onChange={(e) => setListItem('coorganiserSteps', i, e.target.value)} />
                  <Button variant="ghost" size="icon" onClick={() => removeListItem('coorganiserSteps', i)}><Trash2 className="size-4 text-destructive" /></Button>
                </div>
              ) : (
                <span className="text-[0.9375rem] leading-relaxed text-(--color-ink-2)">{step}</span>
              )}
            </li>
          ))}
        </ol>
        {editing && (
          <Button variant="outline" size="sm" className="mt-2 w-fit" onClick={() => addListItem('coorganiserSteps')}>
            <Plus className="size-4" /> Add step
          </Button>
        )}
      </Section>

      {/* Code of conduct */}
      <Section title="Code of conduct">
        {editing ? (
          <RichTextEditor value={draft.conduct} onChange={(v) => set('conduct', v)} rows={3} />
        ) : (
          <p className="max-w-[64ch] text-lg leading-relaxed text-(--color-ink-2) [&_strong]:font-semibold [&_strong]:text-foreground [&_em]:italic [&_u]:underline" dangerouslySetInnerHTML={{ __html: d.conduct }} />
        )}
      </Section>

      {/* CTA */}
      <div className="mt-12 flex flex-col items-start gap-6 rounded-[var(--radius-card)] bg-(--color-well) p-8 text-(--color-well-ink) md:flex-row md:items-center md:justify-between md:p-10">
        <div>
          <h2 className="text-[clamp(1.75rem,1.5vw+1rem,2.25rem)] leading-tight">Ready to host an event?</h2>
          <p className="mt-2 text-[0.9375rem] opacity-75">Reach out and we&apos;ll get back to you as soon as possible.</p>
        </div>
        <a
          href="mailto:suihubathens@sui.io"
          className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-(--color-well-ink) px-6 text-[0.9375rem] font-semibold text-(--color-well) transition-opacity hover:opacity-85"
        >
          <Mail className="size-4" />
          Contact us
        </a>
      </div>
      </div>
    </div>
  )
}

const SECTIONS = [
  'Purpose of the space',
  'Event request process',
  'Event types we support',
  'Space use rules',
  'Requirements & cost',
  'Co-organiser responsibilities',
  'Code of conduct',
]

function slug(title: string) {
  return title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section id={slug(title)} className="flex scroll-mt-8 flex-col gap-5 border-t border-border py-10 first-of-type:border-t-0 first-of-type:pt-0">
      <h2 className="text-[clamp(1.75rem,1.5vw+1rem,2.25rem)] leading-tight">{title}</h2>
      {children}
    </section>
  )
}
