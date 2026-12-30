// Schema.org JSON-LD builders. Rendered with <JsonLd>, they tell search engines and AI
// assistants what each page is about: the club, its articles, matches and videos.
import type { ClubEvent } from '@/lib/events/types'
import { eventSpan } from '@/lib/events/calendar'
import { absoluteUrl, CLUB_LEGAL_NAME, paths, SITE_URL } from './site'

type Thing = Record<string, unknown>

export const ORGANIZATION_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`

/** Drops empty values so the output only carries what is known. */
const compact = <T extends Thing>(obj: T): T =>
  Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0)),
  ) as T

export function organizationJsonLd(site: {
  name: string
  description?: string
  logoUrl?: string
  email?: string
  phone?: string
  sameAs?: (string | undefined)[]
}): Thing {
  return compact({
    '@context': 'https://schema.org',
    '@type': 'SportsOrganization',
    '@id': ORGANIZATION_ID,
    name: CLUB_LEGAL_NAME,
    alternateName: site.name !== CLUB_LEGAL_NAME ? site.name : undefined,
    url: SITE_URL,
    logo: absoluteUrl(site.logoUrl || '/lshc.png'),
    description: site.description,
    sport: 'Handball',
    email: site.email,
    telephone: site.phone,
    address: { '@type': 'PostalAddress', addressCountry: 'MT' },
    areaServed: { '@type': 'Country', name: 'Malta' },
    // From the club history page: founded at De La Salle College in 1998 by Alan Grima.
    foundingDate: '1998',
    founder: { '@type': 'Person', name: 'Alan Grima' },
    sameAs: (site.sameAs ?? []).filter(Boolean),
  })
}

/** The club's youth academy as its own organisation, so searches for "handball academy" can find it. */
export function academyJsonLd(academy: {
  /** The page showing the academy, when known. */
  path?: string
  name: string
  description: string
  venues: { name: string; address?: string | null; locality?: string | null; mapUrl?: string | null }[]
}): Thing {
  return compact({
    '@context': 'https://schema.org',
    '@type': 'SportsOrganization',
    '@id': `${SITE_URL}/#academy`,
    name: academy.name,
    url: academy.path ? absoluteUrl(academy.path) : undefined,
    description: academy.description,
    sport: 'Handball',
    parentOrganization: { '@id': ORGANIZATION_ID },
    areaServed: { '@type': 'Country', name: 'Malta' },
    location: academy.venues.map((venue) =>
      compact({
        '@type': 'SportsActivityLocation',
        name: venue.name,
        hasMap: venue.mapUrl,
        address: compact({
          '@type': 'PostalAddress',
          streetAddress: venue.address,
          addressLocality: venue.locality,
          addressCountry: 'MT',
        }),
      }),
    ),
  })
}

/** A player or coach on their profile page, tied to the club so searches for their name find it. */
export function personJsonLd(person: {
  path: string
  name: string
  description?: string
  image?: string
  jobTitle?: string
  /** The squad they play in, e.g. "La Salle Red". */
  team?: string
}): Thing {
  const url = absoluteUrl(person.path)
  return compact({
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${url}#person`,
    url,
    name: person.name,
    description: person.description,
    image: person.image ? absoluteUrl(person.image) : undefined,
    jobTitle: person.jobTitle,
    memberOf: compact({
      '@type': 'SportsTeam',
      name: person.team || CLUB_LEGAL_NAME,
      sport: 'Handball',
      parentOrganization: person.team && person.team !== CLUB_LEGAL_NAME ? { '@id': ORGANIZATION_ID } : undefined,
    }),
    affiliation: { '@id': ORGANIZATION_ID },
  })
}

/** Questions and answers shown on the page; the answers must match the visible text. */
export function faqJsonLd(items: { question: string; answer: string }[], path?: string): Thing {
  return compact({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': path ? `${absoluteUrl(path)}#faq` : undefined,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  })
}

export function websiteJsonLd(site: { name: string; description?: string }): Thing {
  return compact({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: site.name,
    url: SITE_URL,
    description: site.description,
    inLanguage: 'en-MT',
    publisher: { '@id': ORGANIZATION_ID },
  })
}

/** A photo gallery page: its photos (up to 50) as images of the gallery. */
export function imageGalleryJsonLd(gallery: {
  path: string
  name: string
  description?: string | null
  datePublished?: string | null
  images: { url?: string | null; alt?: string | null }[]
}): Thing {
  const url = absoluteUrl(gallery.path)
  return compact({
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    '@id': `${url}#gallery`,
    url,
    name: gallery.name,
    description: gallery.description ?? undefined,
    datePublished: gallery.datePublished ?? undefined,
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
    image: gallery.images
      .filter((img) => img.url)
      .slice(0, 50)
      .map((img) => compact({ '@type': 'ImageObject', contentUrl: absoluteUrl(img.url!), caption: img.alt || undefined })),
  })
}

/** A breadcrumb trail, Home first. Each crumb is [name, path]; the last is the current page. */
export function breadcrumbJsonLd(crumbs: [name: string, path: string][]): Thing {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'] as [string, string], ...crumbs].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absoluteUrl(path),
    })),
  }
}

export function newsArticleJsonLd(article: {
  path: string
  headline: string
  description?: string
  image?: string
  datePublished: string
  dateModified?: string
  section?: string
  keywords?: string[]
}): Thing {
  const url = absoluteUrl(article.path)
  return compact({
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    '@id': `${url}#article`,
    mainEntityOfPage: url,
    url,
    // Google truncates headlines past 110 characters.
    headline: article.headline.slice(0, 110),
    description: article.description,
    image: article.image ? [absoluteUrl(article.image)] : undefined,
    datePublished: article.datePublished,
    dateModified: article.dateModified ?? article.datePublished,
    articleSection: article.section,
    keywords: article.keywords?.length ? article.keywords.join(', ') : undefined,
    inLanguage: 'en-MT',
    author: { '@type': 'Organization', '@id': ORGANIZATION_ID, name: CLUB_LEGAL_NAME, url: SITE_URL },
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
  })
}

// schema.org's names for a match that was called off or moved; anything else is as scheduled.
const EVENT_STATUS: Record<string, string> = { cancelled: 'EventCancelled', postponed: 'EventPostponed' }

export function sportsEventJsonLd(match: {
  path: string
  name: string
  description?: string
  startDate: string
  venue?: string
  homeTeam: string
  awayTeam: string
  competition?: string
  image?: string
  /** The fixture's status: Scheduled, Finished, Cancelled or Postponed. */
  status?: string | null
}): Thing {
  const url = absoluteUrl(match.path)
  const team = (name: string) => ({ '@type': 'SportsTeam', name, sport: 'Handball' })
  return compact({
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    '@id': `${url}#event`,
    url,
    name: match.name,
    description: match.description,
    sport: 'Handball',
    startDate: match.startDate,
    eventStatus: `https://schema.org/${EVENT_STATUS[String(match.status ?? '').toLowerCase()] ?? 'EventScheduled'}`,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: compact({
      '@type': 'Place',
      name: match.venue ?? 'Malta',
      address: { '@type': 'PostalAddress', addressCountry: 'MT' },
    }),
    homeTeam: team(match.homeTeam),
    awayTeam: team(match.awayTeam),
    competitor: [team(match.homeTeam), team(match.awayTeam)],
    superEvent: match.competition ? { '@type': 'SportsEvent', name: match.competition } : undefined,
    image: match.image ? [absoluteUrl(match.image)] : undefined,
    organizer: { '@id': ORGANIZATION_ID },
  })
}

const OFFER_AVAILABILITY: Partial<Record<ClubEvent['tickets']['state'], string>> = { open: 'InStock', soon: 'PreOrder', 'sold-out': 'SoldOut' }

/** A club event with a fixed date, and its tickets when they're sold here. */
export function clubEventJsonLd(event: ClubEvent): Thing {
  const url = absoluteUrl(paths.event(event.slug))
  const span = eventSpan(event)
  const { tickets } = event
  const availability = OFFER_AVAILABILITY[tickets.state]
  return compact({
    '@context': 'https://schema.org',
    '@type': 'Event',
    '@id': `${url}#event`,
    url,
    name: event.title,
    description: event.summary,
    startDate: span.allDay ? event.startDay : span.start.toISOString(),
    endDate: span.allDay ? event.endDay : event.endTime ? span.end.toISOString() : undefined,
    eventStatus: `https://schema.org/${EVENT_STATUS[event.status] ?? 'EventScheduled'}`,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: event.place ? compact({ '@type': 'Place', name: event.place.name, address: event.place.address ?? event.place.name }) : undefined,
    image: event.imageUrl ? [absoluteUrl(event.imageUrl)] : undefined,
    isAccessibleForFree: tickets.state === 'free' || undefined,
    offers: availability
      ? tickets.product?.options.map((o) =>
          compact({
            '@type': 'Offer',
            name: o.name,
            url: `${url}#tickets`,
            price: (o.price / 100).toFixed(2),
            priceCurrency: 'EUR',
            availability: `https://schema.org/${o.left === 0 ? 'SoldOut' : availability}`,
            validFrom: tickets.opensAt,
          }),
        )
      : undefined,
    organizer: { '@type': 'SportsOrganization', '@id': ORGANIZATION_ID, name: CLUB_LEGAL_NAME, url: SITE_URL },
  })
}

export function videoJsonLd(video: {
  path: string
  name: string
  description: string
  thumbnailUrl?: string
  uploadDate: string
  /** ISO 8601 duration, e.g. "PT4M32S". */
  duration?: string
  contentUrl?: string
  embedUrl?: string
}): Thing {
  const url = absoluteUrl(video.path)
  return compact({
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    '@id': `${url}#video`,
    url,
    name: video.name,
    description: video.description,
    thumbnailUrl: video.thumbnailUrl ? [absoluteUrl(video.thumbnailUrl)] : undefined,
    uploadDate: video.uploadDate,
    duration: video.duration,
    contentUrl: video.contentUrl,
    embedUrl: video.embedUrl,
    publisher: { '@id': ORGANIZATION_ID },
  })
}

/** "4:32" or "1:02:03" → "PT4M32S" / "PT1H2M3S". Anything else → undefined. */
export function isoDuration(text?: string | null): string | undefined {
  if (!text || !/^\d+(:\d{1,2}){1,2}$/.test(text.trim())) return undefined
  const parts = text.trim().split(':').map(Number)
  const [h, m, s] = parts.length === 3 ? parts : [0, ...parts]
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s || (!h && !m) ? `${s}S` : ''}`
}

export function productJsonLd(product: {
  path: string
  name: string
  description?: string
  image?: string
  /** In cents. */
  price: number
  currency: string
  inStock: boolean
}): Thing {
  const url = absoluteUrl(product.path)
  return compact({
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    url,
    name: product.name,
    description: product.description,
    image: product.image ? [absoluteUrl(product.image)] : undefined,
    brand: { '@type': 'Brand', name: CLUB_LEGAL_NAME },
    offers: {
      '@type': 'Offer',
      url,
      price: (product.price / 100).toFixed(2),
      priceCurrency: product.currency,
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@id': ORGANIZATION_ID },
    },
  })
}
