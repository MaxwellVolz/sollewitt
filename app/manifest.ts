import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: `${site.path}/`,
    name: site.name,
    short_name: 'Sol LeWitt',
    description: site.description,
    start_url: `${site.path}/`,
    scope: `${site.path}/`,
    display: 'standalone',
    background_color: site.background,
    theme_color: site.background,
    icons: [
      { src: `${site.path}/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { src: `${site.path}/icon-512.png`, sizes: '512x512', type: 'image/png' },
      { src: `${site.path}/icon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
