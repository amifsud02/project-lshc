import { canAddToCalendar, eventIcs } from '@/lib/events/calendar'
import { getEventBySlug } from '@/lib/events/data'

/** GET /events/<slug>/event.ics: the event for Apple Calendar, Outlook and others. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const event = (await getEventBySlug((await params).slug))?.event
  if (!event || !canAddToCalendar(event)) return new Response('Not found', { status: 404 })
  return new Response(eventIcs(event), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      // Inline, so iPhones offer to add it straight away; computers download it.
      'Content-Disposition': `inline; filename="${encodeURIComponent(event.slug)}.ics"`,
      'X-Robots-Tag': 'noindex',
    },
  })
}
