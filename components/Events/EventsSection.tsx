import Link from 'next/link'
import { getEvents } from '@/lib/events/data'
import { isEventCategory, type EventCategory } from '@/lib/events/types'
import { paths } from '@/lib/seo/site'
import { EventCards, EventRows } from './EventParts'

type Props = {
  heading?: string | null
  intro?: string | null
  layout?: 'cards' | 'list' | null
  source?: 'upcoming' | 'chosen' | null
  events?: ({ id: string } | string)[] | null
  categories?: EventCategory[] | null
  onlyWithTickets?: boolean | null
  limit?: number | null
  showViewAll?: boolean | null
}

/** The "Events" page-builder block: what's coming up, or events picked by hand. Hidden when there are none. */
export default async function EventsSection({ heading, intro, layout, source, events: chosen, categories, onlyWithTickets, limit, showViewAll }: Props) {
  const { upcoming } = await getEvents()
  const ids = (chosen ?? []).map((e) => String(typeof e === 'object' ? e.id : e))
  const wanted = (categories ?? []).filter(isEventCategory)
  // Events picked by hand drop off by themselves once they're over.
  const events =
    source === 'chosen'
      ? ids.flatMap((id) => upcoming.find((e) => e.id === id) ?? [])
      : upcoming
          .filter((e) => e.status !== 'cancelled')
          .filter((e) => !wanted.length || wanted.includes(e.category))
          .filter((e) => !onlyWithTickets || e.tickets.state === 'open' || e.tickets.state === 'external')
          .slice(0, limit ?? 4)
  if (!events.length) return null

  return (
    <section className="parent events-section">
      <div className="events-section__head">
        <h2 className="events-heading">{heading || 'Club events'}</h2>
        {showViewAll !== false ? (
          <Link href={paths.events} className="events-section__all">
            View all
          </Link>
        ) : null}
      </div>
      {intro ? <p className="events-section__intro">{intro}</p> : null}
      {layout === 'list' ? <EventRows events={events} /> : <EventCards events={events} />}
    </section>
  )
}
