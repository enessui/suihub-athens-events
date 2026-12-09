# SuiHub Athens design system

Locked from the Hallmark **Dusk** theme (redesign, full depth), with the
brand's Sui blue as the signal colour. Every public page follows it; pages
differ in composition, never in palette, type or controls.

## Tokens

All colours, fonts, radii and shadows live in `app/dusk-tokens.css`; shadcn's
tokens in `app/globals.css` point at them. No literal colour in components:
use the Tailwind token classes (`bg-background`, `text-foreground`,
`text-muted-foreground`, `border-border`, `bg-primary`, …) or a token
directly (`text-(--color-ink-2)`, `bg-(--color-well)`).

| Role | Token |
| --- | --- |
| Page | `--color-paper` (slate); raised `--color-paper-2`, `--color-paper-3` |
| Text | `--color-ink`; leads `--color-ink-2`; quiet `--color-ink-3` |
| Rules | `--color-rule` (hairlines between rows) |
| Signal | `--color-signal` (Sui blue): done, on, focused, the primary action |
| Second signal | `--color-accent-2` (apricot): open, waiting, owed. Never a large fill |
| Light surface | `--color-well` (bone) holding one `--color-well-card` |
| Footer | `--color-shade` |

## Light and dark

Dark (slate) is the default. The light set in `app/dusk-tokens.css` (bone
paper, slate ink, a deeper Sui blue that holds contrast as text, white glass)
applies when `<html data-theme="light">`. `lib/theme.ts` sets that before
first paint: the visitor's own pick from the header toggle
(`components/theme-toggle.tsx`, saved in localStorage) wins; with no pick it
follows the device's light preference live; otherwise dark.

- Write components against tokens only; both schemes then follow for free.
- Tailwind's `dark:` variant means "not `data-theme="light"`"; there is no
  `.dark` class.
- Embedded maps carry `.dusk-map` (darkened in dark only); the white SuiHub
  mark carries `.brand-mark` (drawn in ink on light).



- Headings: Wix Madefor Display 500, tracking -0.022em, sentence case.
  Weight is held at 500 site-wide; size carries hierarchy.
- Body: Wix Madefor Text 400/500, 15 to 18px, leads in `--color-ink-2`.
- Figures: `tabular-nums`.
- Labels, captions, table heads: body face a step smaller, sentence case,
  never tracked capitals, never an eyebrow above a heading.

## Surfaces

- **Slate** is every band. Sections are separated by space and hairline
  rules, not by boxed cards.
- **Glass** (`.dusk-glass`) only over a photograph or the map: the product's
  pane, with its lit top edge. Never glass on glass.
- **Bone well**: a light surface holding one white card (the QR code).
- **Photographs**: the hub's own (`public/hub/`), full-bleed in heroes with a
  slate scrim behind the words; the photograph drifts slowly (`.dusk-drift`).
- Maps are darkened with a CSS filter so they sit in the slate.

## Controls

- One primary pill: `bg-primary text-primary-foreground`, min-height 48px,
  a light inset top edge, hover to `--color-signal-hi`.
- One ghost pill beside it: `bg-foreground/[0.06]`.
- Every control has hover, focus-visible (global ring), active (1px press)
  and disabled states.
- Tabs are a ruled list with a dot, never boxed segments.

## Layout

- Container `max-w-6xl` with `px-4 md:px-6`; one container width per page.
- Hero: one photograph or the page's real thing, the head and its actions
  visible at 1280 x 800.
- Lists of things (milestones, events, rules) are ruled rows, not tiles.
- Never a grid of stat tiles; figures live in rows or one ruled tally.

## Motion

`transform` and `opacity` only, never `transition: all`. Rows rise in once;
the hero photograph drifts. Everything is still under reduced motion and
visible without JavaScript.
