import Link from 'next/link'
import type { ClubEvent } from '@/lib/events/types'
import { paths } from '@/lib/seo/site'
import { EventRows } from './EventParts'

/** The whole club calendar: a sheet per year. */
export default function EventsHub({ upcoming, past }: { upcoming: ClubEvent[]; past: ClubEvent[] }) {
  const years = [...new Set(upcoming.map((e) => e.startDay.slice(0, 4)))]
  return (
    <div className="parent events-hub">
      {years.map((year) => (
        <section key={year} aria-labelledby={`y-${year}`}>
          <h2 id={`y-${year}`} className="events-heading">
            {year}
          </h2>
          <EventRows events={upcoming.filter((e) => e.startDay.startsWith(year))} />
        </section>
      ))}
      {upcoming.length === 0 ? <p>Nothing on the calendar yet. Check back soon.</p> : null}
      <p className="events-hub__note">
        Looking for a match? See <Link href={paths.fixtures}>fixtures and results</Link>.
      </p>
      {past.length ? (
        <section aria-labelledby="past-events">
          <h2 id="past-events" className="events-heading">
            Past events
          </h2>
          <EventRows events={past} past />
        </section>
      ) : null}
    </div>
  )
}
