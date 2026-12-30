import Image from 'next/image'
import Link from 'next/link'
import { formatPrice } from '@/lib/shop/types'
import { canAddToCalendar, googleCalendarUrl } from '@/lib/events/calendar'
import { paths } from '@/lib/seo/site'
import { dateText, dateTile, ticketLabel, timeText, type ClubEvent } from '@/lib/events/types'
import './events.css'

const weekday = (day: string) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long' }).format(new Date(`${day}T12:00:00Z`))

/** What the large date leaves out: "Saturday, 19:30, De La Salle College" or "Mid-February, date to be confirmed". */
function details(event: ClubEvent): string {
  if (event.status === 'cancelled') return 'Cancelled'
  if (event.status === 'postponed') return 'Postponed, new date to follow'
  const when = event.tentative ? [event.dateLabel, 'date to be confirmed'] : [event.endDay ? undefined : weekday(event.startDay), timeText(event)]
  const text = [...when, event.place?.name].filter(Boolean).join(', ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Price and the way to pay, or nothing: the only solid button in a list is one that sells. */
function EventTicketLine({ event }: { event: ClubEvent }) {
  const label = ticketLabel(event.tickets, formatPrice)
  const outside = event.tickets.url?.startsWith('http')
  const button =
    event.tickets.state === 'open' ? (
      <Link href={`${paths.event(event.slug)}#tickets`} className="btn btn--sm" aria-label={`Buy tickets for ${event.title}`}>
        Buy tickets
      </Link>
    ) : event.tickets.state === 'external' ? (
      <a href={event.tickets.url} className="btn btn--sm" {...(outside ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {event.tickets.buttonLabel ?? 'Book now'}
        <span className="sr-only"> for {event.title}</span>
      </a>
    ) : null
  if (!label && !button) return null
  return (
    <div className="event-line">
      {label ? <span className="event-line__price">{label}</span> : null}
      {button}
    </div>
  )
}

function EventDate({ event }: { event: ClubEvent }) {
  const { day, month } = dateTile(event)
  return (
    <p className="event-date">
      {day ? <span>{day}</span> : null} <span>{month}</span>
    </p>
  )
}

/** The calendar: one sheet of rows. A photo or poster shows when the event has one. */
export function EventRows({ events, past = false }: { events: ClubEvent[]; past?: boolean }) {
  return (
    <ul className="event-rows">
      {events.map((event) => (
        <li key={event.id} className="event-row">
          <EventDate event={event} />
          <div className="event-row__text">
            <h3 className="event-title">
              <Link href={paths.event(event.slug)}>{event.title}</Link>
            </h3>
            <p className="event-details">{details(event)}</p>
            {past ? null : <EventTicketLine event={event} />}
          </div>
          {event.imageUrl ? (
            <div className="event-row__image">
              <Image src={event.imageUrl} alt="" fill sizes="180px" />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

/** Events side by side, laid out like the news cards. Without a photo, the date takes its place. */
export function EventCards({ events }: { events: ClubEvent[] }) {
  return (
    <ul className="event-cards">
      {events.map((event) => (
        <li key={event.id} className="event-card">
          <div className="event-card__image">
            {event.imageUrl ? <Image src={event.imageUrl} alt="" fill sizes="(min-width: 992px) 300px, 85vw" /> : null}
            <EventDate event={event} />
          </div>
          <h3 className="event-title">
            <Link href={paths.event(event.slug)}>{event.title}</Link>
          </h3>
          <p className="event-details">{details(event)}</p>
          <EventTicketLine event={event} />
        </li>
      ))}
    </ul>
  )
}

/** Date, time and place on an event's own page. */
export function EventFacts({ event }: { event: ClubEvent }) {
  const time = timeText(event)
  return (
    <dl className="event-facts">
      <div>
        <dt>Date</dt>
        <dd>
          {dateText(event)}
          {event.status === 'cancelled' ? ' (cancelled)' : event.status === 'postponed' ? ' (postponed)' : event.tentative ? ', to be confirmed' : ''}
        </dd>
      </div>
      {time ? (
        <div>
          <dt>Time</dt>
          <dd>{time}</dd>
        </div>
      ) : null}
      {event.place ? (
        <div>
          <dt>Place</dt>
          <dd>
            {[event.place.name, event.place.address].filter(Boolean).join(', ')}
            {event.place.mapUrl ? (
              <>
                {' '}
                <a href={event.place.mapUrl} target="_blank" rel="noopener noreferrer" className="link">
                  Map
                </a>
              </>
            ) : null}
          </dd>
        </div>
      ) : null}
      {canAddToCalendar(event) ? (
        <div>
          <dt>Add to calendar</dt>
          <dd className="event-facts__links">
            <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className="link">
              Google
            </a>
            <a href={`${paths.event(event.slug)}/event.ics`} className="link">
              Apple or Outlook
            </a>
          </dd>
        </div>
      ) : null}
    </dl>
  )
}
