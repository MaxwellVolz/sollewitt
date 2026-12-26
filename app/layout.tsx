import type { Metadata, Viewport } from 'next'
import { Libre_Franklin } from 'next/font/google'
import { site } from '@/lib/site'
import '@/styles/globals.css'

const franklin = Libre_Franklin({
  subsets: ['latin'],
  variable: '--font-franklin',
})

// Icons and the share image come from the files in app/ (icon.svg, favicon.ico,
// apple-icon.png, opengraph-image.png); Next adds their tags.
export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: site.title,
  description: site.description,
  applicationName: site.name,
  authors: [site.author],
  creator: site.author.name,
  formatDetection: { telephone: false, date: false, address: false, email: false },
  appleWebApp: { title: 'Sol LeWitt' },
  openGraph: {
    type: 'website',
    siteName: 'intervolz',
    locale: 'en_US',
    url: site.url,
    title: site.title,
    description: site.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
  },
}

export const viewport: Viewport = {
  themeColor: site.background,
  colorScheme: 'light',
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={franklin.variable}>
      <body>{children}</body>
    </html>
  )
}
