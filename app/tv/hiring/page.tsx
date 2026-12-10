import { qrSvg } from '@/lib/qr'

export const metadata = {
  title: "We're hiring · SuiHub Athens",
  robots: { index: false },
}

// The role on screen. Swap these to advertise a different opening.
const ROLE = {
  company: 'Mysten Labs',
  logo: '/brands/mysten-labs.png', // official mark (Mysten Labs' GitHub avatar)
  title: ['Software Engineer,', 'Partner Solutions'],
  tags: ['Remote · Greece'],
  url: 'https://jobs.ashbyhq.com/mystenlabs/7a9c9bef-677d-4209-b305-276f31bba4d7',
}

// Code symbols drifting up the background. Fixed values so every render matches.
const GLYPHS = [
  { text: '</>', left: '5%', size: 3.2, duration: 22, delay: 0 },
  { text: '{ }', left: '17%', size: 2.4, duration: 26, delay: 9 },
  { text: ';', left: '28%', size: 3, duration: 19, delay: 4 },
  { text: '=>', left: '41%', size: 2.6, duration: 28, delay: 14 },
  { text: '</>', left: '53%', size: 2.2, duration: 24, delay: 7 },
  { text: '( )', left: '64%', size: 2.8, duration: 21, delay: 17 },
  { text: '{ }', left: '75%', size: 3.4, duration: 27, delay: 2 },
  { text: '=>', left: '86%', size: 2.3, duration: 20, delay: 11 },
  { text: ';', left: '95%', size: 2.7, duration: 25, delay: 6 },
]

const CSS = `
  @keyframes tvDrift { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(9vmin, 7vmin); } }
  @keyframes tvRise {
    0% { transform: translateY(0); opacity: 0; }
    12%, 88% { opacity: 1; }
    100% { transform: translateY(-130vh); opacity: 0; }
  }
  @keyframes tvFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1vmin); } }
  @keyframes tvGlow {
    0%, 100% { box-shadow: 0 0 6vmin color-mix(in oklab, var(--color-signal) 25%, transparent); }
    50% { box-shadow: 0 0 12vmin color-mix(in oklab, var(--color-signal) 55%, transparent); }
  }
  @keyframes tvPulse {
    0% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--color-success) 60%, transparent); }
    70%, 100% { box-shadow: 0 0 0 2.6vmin transparent; }
  }
  @keyframes tvShine { 0% { background-position: 200% 0; } 60%, 100% { background-position: -100% 0; } }

  .tv-glow-a { animation: tvDrift 26s ease-in-out infinite; }
  .tv-glow-b { animation: tvDrift 32s ease-in-out infinite reverse; }
  .tv-glyph { animation: tvRise linear infinite; }
  .tv-card { animation: tvFloat 6s ease-in-out infinite, tvGlow 4s ease-in-out infinite; }
  .tv-live { animation: tvPulse 2s ease-out infinite; }
  .tv-shine {
    background: linear-gradient(100deg, var(--color-signal) 40%, var(--color-signal-soft) 50%, var(--color-signal) 60%) 0 0 / 200% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: tvShine 6s ease-in-out infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    .tv-glow-a, .tv-glow-b, .tv-card, .tv-live, .tv-shine { animation: none !important; }
    .tv-glyph { display: none; }
  }
`

export default async function HiringTvPage() {
  const qr = await qrSvg(ROLE.url)

  return (
    <div className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-(--color-paper) font-sans text-(--color-ink)">
      <style>{CSS}</style>

      {/* Backdrop */}
      <div aria-hidden className="tv-glow-a pointer-events-none absolute -left-[25vmin] -top-[35vmin] size-[95vmin] rounded-full bg-(--color-signal)/20 blur-[14vmin]" />
      <div aria-hidden className="tv-glow-b pointer-events-none absolute -bottom-[45vmin] -right-[15vmin] size-[85vmin] rounded-full bg-(--color-signal)/10 blur-[14vmin]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 font-mono">
        {GLYPHS.map((g, i) => (
          <span
            key={i}
            className="tv-glyph absolute top-full font-semibold text-(--color-signal)/25"
            style={{ left: g.left, fontSize: `${g.size}vmin`, animationDuration: `${g.duration}s`, animationDelay: `-${g.delay}s` }}
          >
            {g.text}
          </span>
        ))}
      </div>

      <header className="relative flex shrink-0 items-center gap-[2vmin] px-[5.3vmin] py-[2.5vmin]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/suihub-wordmark.png" alt="SuiHub Athens" className="h-[4.8vmin] w-auto" />
        <div className="h-[3.5vmin] w-px bg-(--color-rule)" />
        <p className="whitespace-nowrap text-[2.6vmin] font-medium text-(--color-ink-2)">Athens</p>
      </header>

      <main className="relative grid min-h-0 flex-1 grid-cols-[1.3fr_1fr] items-center gap-[6vmin] px-[8vmin] portrait:grid-cols-1 portrait:content-center portrait:justify-items-center portrait:text-center">
        <section>
          <h1 className="flex items-center gap-[3vmin] whitespace-nowrap font-heading text-[14vmin] leading-none tracking-[-0.03em] portrait:justify-center portrait:text-[11vmin]">
            <span className="tv-live size-[3.2vmin] shrink-0 rounded-full bg-(--color-success)" aria-hidden />
            <span>
              We&apos;re <span className="tv-shine">hiring</span>
            </span>
          </h1>
          <p className="mt-[4.5vmin] font-heading text-[5.4vmin] leading-tight text-(--color-ink)">
            {ROLE.title[0]}
            <br />
            {ROLE.title[1]}
          </p>
          <p className="mt-[3vmin] flex items-center gap-[2vmin] portrait:justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ROLE.logo} alt="" className="size-[7vmin] rounded-[1.6vmin] shadow-[0_0_4vmin_color-mix(in_oklab,var(--color-signal)_35%,transparent)]" />
            <span className="text-[4vmin] font-medium">{ROLE.company}</span>
          </p>
          <ul className="mt-[4.5vmin] flex flex-wrap gap-[1.4vmin] portrait:justify-center">
            {ROLE.tags.map((tag) => (
              <li key={tag} className="whitespace-nowrap rounded-full bg-(--color-paper-3) px-[2.2vmin] py-[1.1vmin] text-[2.3vmin] font-medium text-(--color-ink)">
                {tag}
              </li>
            ))}
          </ul>
        </section>

        <section className="justify-self-center">
          <div className="tv-card w-[52vmin] rounded-[4vmin] bg-(--color-well-card) p-[3.5vmin] text-(--color-well-ink)">
            <div
              className="aspect-square w-full [&>svg]:block [&>svg]:size-full"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
            <p className="mt-[2.4vmin] text-center font-heading text-[3.4vmin]">Scan to apply</p>
          </div>
        </section>
      </main>
    </div>
  )
}
