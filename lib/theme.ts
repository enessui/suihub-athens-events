export type Theme = 'light' | 'dark'

/** localStorage key holding a visitor's own pick; absent means "follow the device". */
export const THEME_KEY = 'suihub:theme'

// Runs before first paint (see app/layout.tsx) so the page never flashes the
// wrong theme. A stored pick wins; otherwise the device's light preference;
// otherwise dark. Without a stored pick it keeps following the device live.
export const THEME_SCRIPT = `(function(){var d=document.documentElement;try{var m=matchMedia('(prefers-color-scheme: light)');var apply=function(){var s=localStorage.getItem('${THEME_KEY}');d.dataset.theme=s==='light'||s==='dark'?s:(m.matches?'light':'dark')};apply();m.addEventListener('change',apply)}catch(e){d.dataset.theme='dark'}})()`
