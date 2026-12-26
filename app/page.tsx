import type { Metadata } from 'next'
import { Gallery } from '@/components/Gallery'
import { drawings } from '@/lib/drawings'
import { site } from '@/lib/site'

// Here rather than in the layout, so the 404 page does not claim to be this one.
export const metadata: Metadata = {
  alternates: { canonical: site.url },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
}

const LEWITT = {
  '@type': 'Person',
  name: 'Sol LeWitt',
  sameAs: 'https://en.wikipedia.org/wiki/Sol_LeWitt',
}

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': site.url,
  url: site.url,
  name: site.name,
  description: site.description,
  inLanguage: 'en',
  isAccessibleForFree: true,
  author: { '@type': 'Person', ...site.author },
  isPartOf: { '@type': 'WebSite', name: 'intervolz', url: `${site.origin}/` },
  about: LEWITT,
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: drawings.length,
    itemListElement: drawings.map((d, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'CreativeWork',
        name: d.title,
        url: `${site.url}#${d.id}`,
        // The page shows interpretations; LeWitt's originals are what they are based on.
        isBasedOn: {
          '@type': 'VisualArtwork',
          name: d.title,
          creator: LEWITT,
          dateCreated: d.year ? String(d.year) : undefined,
          artMedium: d.medium,
        },
      },
    })),
  },
}

export default function Home() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <Gallery />
    </main>
  )
}
