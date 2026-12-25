import type { Metadata, Viewport } from 'next'
import { Libre_Franklin } from 'next/font/google'
import '@/styles/globals.css'

const franklin = Libre_Franklin({
  subsets: ['latin'],
  variable: '--font-franklin',
})

export const metadata: Metadata = {
  title: 'Sol LeWitt — Generative Wall Drawings',
  description: 'Instruction-driven generative wall drawings in a spatial web gallery, a tribute to Sol LeWitt.',
}

export const viewport: Viewport = {
  themeColor: '#efefed',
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
