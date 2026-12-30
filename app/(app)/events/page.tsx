import type { Metadata, ResolvingMetadata } from 'next'

import EventsHub from '@/components/Events/EventsHub'
import PageHeader from '@/components/PageHeader/PageHeader'
import JsonLd from '@/components/Seo/JsonLd'
import { getEvents } from '@/lib/events/data'
import { paths } from '@/lib/seo/site'
import { breadcrumbJsonLd } from '@/lib/seo/structuredData'
import { siteOpenGraph } from '@/lib/utils/metadata'

export const revalidate = 60

const TITLE = 'Calendar of events'
const DESCRIPTION = 'What’s on at La Salle Handball Club in Malta: socials, nursery festivals, training camps and club meetings, with dates and tickets.'

export async function generateMetadata(_: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: paths.events },
    openGraph: await siteOpenGraph(parent, { title: TITLE, description: DESCRIPTION, url: paths.events }),
  }
}

export default async function EventsPage() {
  const { upcoming, past } = await getEvents()
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([[TITLE, paths.events]])} />
      <PageHeader pageName={TITLE} asHeading />
      <EventsHub upcoming={upcoming} past={past} />
    </>
  )
}
