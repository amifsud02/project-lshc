import type { Metadata, ResolvingMetadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'

import { EventFacts, EventRows } from '@/components/Events/EventParts'
import TicketPicker from '@/components/Events/TicketPicker'
import PageHeader from '@/components/PageHeader/PageHeader'
import JsonLd from '@/components/Seo/JsonLd'
import { getEventBySlug, getEvents } from '@/lib/events/data'
import { dateText, momentText, type ClubEvent } from '@/lib/events/types'
import { seoDescription, seoImage, seoTitle, seoTitleText } from '@/lib/seo/meta'
import { paths } from '@/lib/seo/site'
import { breadcrumbJsonLd, clubEventJsonLd } from '@/lib/seo/structuredData'
import { siteOpenGraph } from '@/lib/utils/metadata'

export const revalidate = 60

// Nothing is pre-built; each page renders on its first visit and is then cached (see `revalidate`).
export function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  const found = await getEventBySlug((await params).slug)
  if (!found) return { title: 'Event not found' }
  const { event, doc } = found
  const description = seoDescription(doc.meta) ?? event.summary ?? `${event.title}, ${dateText(event)}${event.place ? `, ${event.place.name}` : ''}.`
  const image = seoImage(doc.meta, event.imageUrl)
  return {
    title: seoTitle(doc.meta, event.title),
    description,
    alternates: { canonical: paths.event(event.slug) },
    openGraph: await siteOpenGraph(parent, {
      title: seoTitleText(doc.meta, event.title),
      description,
      url: paths.event(event.slug),
      ...(image ? { images: [image] } : {}),
    }),
  }
}

/** What to do about tickets right now; nothing at all when the event doesn't mention them. */
function Tickets({ event }: { event: ClubEvent }) {
  const { tickets } = event
  if (tickets.state === 'none') return null
  const outside = tickets.url?.startsWith('http')
  return (
    <section id="tickets" className="ticket-box" aria-labelledby="tickets-title">
      <h2 id="tickets-title" className="ticket-box__title">
        {tickets.state === 'free' ? 'Free entry' : 'Tickets'}
      </h2>
      {tickets.state === 'free' ? <p className="ticket-box__text">No ticket or booking needed.</p> : null}
      {tickets.state === 'soon' ? <p className="ticket-box__text">On sale from {momentText(tickets.opensAt!)}.</p> : null}
      {tickets.state === 'sold-out' ? <p className="ticket-box__text">Sold out.</p> : null}
      {tickets.state === 'closed' ? <p className="ticket-box__text">Ticket sales are closed.</p> : null}
      {tickets.note ? <p className="ticket-box__text">{tickets.note}</p> : null}
      {tickets.state === 'open' ? (
        <>
          <TicketPicker product={tickets.product!} />
          {tickets.closesAt ? <p className="ticket-picker__hint">Sales close {momentText(tickets.closesAt)}.</p> : null}
        </>
      ) : null}
      {tickets.state === 'external' ? (
        <a href={tickets.url} className="btn btn--block" {...(outside ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {tickets.buttonLabel ?? 'Book now'}
        </a>
      ) : null}
    </section>
  )
}

export default async function EventPage({ params }: Props) {
  const found = await getEventBySlug((await params).slug)
  if (!found) notFound()
  const { event } = found
  const { upcoming } = await getEvents()
  const more = upcoming.filter((e) => e.id !== event.id && e.status !== 'cancelled').slice(0, 3)
  const hasTickets = event.tickets.state !== 'none'

  return (
    <>
      <JsonLd
        data={[
          // Search engines need a real day, so tentative events are left out until it's fixed.
          ...(event.tentative ? [] : [clubEventJsonLd(event)]),
          breadcrumbJsonLd([
            ['Calendar of events', paths.events],
            [event.title, paths.event(event.slug)],
          ]),
        ]}
      />
      <PageHeader pageName={event.title} asHeading />

      <div className={`parent event-page ${event.imageUrl ? 'event-page--image' : hasTickets ? 'event-page--tickets' : ''}`}>
        {event.imageUrl ? (
          <Image
            className="event-page__image"
            src={event.imageUrl}
            alt=""
            width={event.imageSize?.width ?? 1200}
            height={event.imageSize?.height ?? 900}
            sizes="(min-width: 992px) 480px, 100vw"
            priority
          />
        ) : null}
        <EventFacts event={event} />
        <Tickets event={event} />
        <div className="event-page__about">
          {event.summary ? <p>{event.summary}</p> : null}
          {event.description ? (
            <div className="prose">
              <RichText data={event.description as any} />
            </div>
          ) : null}
          {!event.summary && !event.description ? <p>We&apos;ll add more details closer to the day.</p> : null}
        </div>
      </div>

      {more.length ? (
        <section className="parent events-section" aria-labelledby="more-events">
          <div className="events-section__head">
            <h2 id="more-events" className="events-heading">
              More events
            </h2>
            <Link href={paths.events} className="events-section__all">
              View all
            </Link>
          </div>
          <EventRows events={more} />
        </section>
      ) : null}
    </>
  )
}
