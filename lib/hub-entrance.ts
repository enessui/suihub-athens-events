export const ENTERED_KEY = 'suihub:entered'

// Runs before first paint (see app/layout.tsx) so visitors who already stepped
// inside this session never see the entrance flash on screen.
export const ENTERED_SCRIPT = `try{if(sessionStorage.getItem('${ENTERED_KEY}'))document.documentElement.dataset.entered='1'}catch(e){}`
