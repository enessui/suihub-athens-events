/**
 * The lounge screens always wear Dusk's dark set, whatever the TV browser's
 * light or dark preference: its data-theme="dark" re-declares the dark tokens (see
 * app/dusk-tokens.css). Screens use the Dusk tokens directly.
 */
export default function TvLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-theme="dark" className="tv-dusk">
      {children}
    </div>
  )
}
