// "Add to calendar": the same event as a Google Calendar link and as an .ics file, which Apple
// Calendar and Outlook open.
import { absoluteUrl, paths } from '@/lib/seo/site'
import { maltaTimeToUTC } from '@/lib/utils/maltaTime'
import type { ClubEvent } from './types'

type Span = { allDay: true; start: string; end: string } | { allDay: false; start: Date; end: Date }

const addDays = (day: string, n: number) => {
  const date = new Date(`${day}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + n)
  return date.toISOString().slice(0, 10)
}

/**
 * When the event runs. Without a start time it fills whole days, and `end` is then the day after,
 * as calendars expect. An end time earlier than the start is past midnight. With no end time, the
 * event ends when it starts rather than at a time nobody gave.
 */
export function eventSpan(event: ClubEvent): Span {
  const { startDay, endDay, startTime, endTime } = event
  if (!startTime || (endDay && !endTime)) return { allDay: true, start: startDay, end: addDays(endDay ?? startDay, 1) }
  const start = maltaTimeToUTC(`${startDay}T${startTime}`)
  if (!endTime) return { allDay: false, start, end: start }
  const lastDay = endDay ?? (endTime < startTime ? addDays(startDay, 1) : startDay)
  return { allDay: false, start, end: maltaTimeToUTC(`${lastDay}T${endTime}`) }
}

/** Only events that are going ahead on a known day: anything else would leave a wrong date in people's calendars. */
export const canAddToCalendar = (event: ClubEvent) => {
  if (event.tentative || event.status !== 'scheduled') return false
  const { end } = eventSpan(event)
  return new Date(end) > new Date()
}

const stamp = (value: Date | string) => (typeof value === 'string' ? value.replaceAll('-', '') : value.toISOString().replace(/[-:]|\.\d{3}/g, ''))
const place = (event: ClubEvent) => [event.place?.name, event.place?.address].filter(Boolean).join(', ')
const notes = (event: ClubEvent) => [event.summary, absoluteUrl(paths.event(event.slug))].filter(Boolean).join('\n\n')

export function googleCalendarUrl(event: ClubEvent): string {
  const { start, end } = eventSpan(event)
  const params = new URLSearchParams({ action: 'TEMPLATE', text: event.title, dates: `${stamp(start)}/${stamp(end)}`, details: notes(event) })
  if (event.place) params.set('location', place(event))
  return `https://calendar.google.com/calendar/render?${params}`
}

const escape = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')

/** Lines may hold at most 75 bytes; longer ones continue on the next line after a space. */
function fold(line: string): string {
  const encoder = new TextEncoder()
  const lines: string[] = []
  let current = ''
  for (const char of line) {
    if (encoder.encode(current + char).length > 74) {
      lines.push(current)
      current = ''
    }
    current += char
  }
  return [...lines, current].join('\r\n ')
}

export function eventIcs(event: ClubEvent): string {
  const span = eventSpan(event)
  const type = span.allDay ? ';VALUE=DATE' : ''
  const url = absoluteUrl(paths.event(event.slug))
  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//La Salle Handball Club//Events//EN',
      'BEGIN:VEVENT',
      // The same every time, so adding an event again updates it instead of doubling it.
      `UID:event-${event.id}@lasallehandball.com`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART${type}:${stamp(span.start)}`,
      `DTEND${type}:${stamp(span.end)}`,
      `SUMMARY:${escape(event.title)}`,
      `DESCRIPTION:${escape(notes(event))}`,
      ...(event.place ? [`LOCATION:${escape(place(event))}`] : []),
      `URL:${url}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ]
      .map(fold)
      .join('\r\n') + '\r\n'
  )
}
