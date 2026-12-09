import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Wix_Madefor_Display, Wix_Madefor_Text } from 'next/font/google'
import Script from 'next/script'
import { Toaster } from '@/components/ui/sonner'
import { SiteFooter } from '@/components/site-footer'
import { ENTERED_SCRIPT } from '@/lib/hub-entrance'
import { THEME_SCRIPT } from '@/lib/theme'
import './globals.css'

// Site type (Hallmark Dusk): Wix Madefor Display for headings, Text for the
// rest. app/dusk-tokens.css maps these into --font-display and --font-body.
const wixDisplay = Wix_Madefor_Display({
  variable: '--font-wix-display',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})
const wixText = Wix_Madefor_Text({
  variable: '--font-wix-text',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

export const metadata: Metadata = {
  title: 'SuiHub Events · Coworking Calendar',
  description:
    'Discover workshops, talks, socials and more happening at our coworking space every month.',
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark light',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfaf8' }, // light paper
    { color: '#12141b' }, // Dusk slate (--color-paper), the default
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${wixDisplay.variable} ${wixText.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        <Script id="theme" strategy="beforeInteractive">{THEME_SCRIPT}</Script>
        <Script id="hub-entered" strategy="beforeInteractive">{ENTERED_SCRIPT}</Script>
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-background" />
        <div className="relative z-10">
          {children}
          <SiteFooter />
        </div>
        <Toaster richColors position="top-center" />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
