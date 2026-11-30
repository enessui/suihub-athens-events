import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import Script from 'next/script'
import { Toaster } from '@/components/ui/sonner'
import { SiteFooter } from '@/components/site-footer'
import { ENTERED_SCRIPT } from '@/lib/hub-entrance'
import './globals.css'

// Site typeface: Geist for headlines and body copy.
const geist = Geist({
  variable: '--font-geist',
  subsets: ['latin'],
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
  colorScheme: 'light',
  themeColor: '#4DA2FF',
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
      className={`light ${geist.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        <Script id="hub-entered" strategy="beforeInteractive">{ENTERED_SCRIPT}</Script>
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-white" />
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
