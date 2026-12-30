import type { Payload, Where } from 'payload'
import { mapProduct, type ShopProduct } from '@/lib/shop/products'
import { priceRange } from '@/lib/shop/variants'
import { cachedFind } from '@/lib/utils/payload/cached'
import { maltaTimeToUTC } from '@/lib/utils/maltaTime'
import { isEventCategory, type ClubEvent, type EventTickets, type TicketProduct } from './types'

const maltaDay = (date: Date | string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Malta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(date))

const object = (value: unknown): any => (value && typeof value === 'object' ? value : undefined)
const text = (value: unknown) => String(value ?? '').trim() || undefined

/** The last day an event counts as upcoming: a tentative one stays until its month is out. */
const lastDay = (startDay: string, endDay: string | undefined, tentative: boolean) => {
  if (endDay) return endDay
  if (!tentative) return startDay
  const [y, m] = startDay.split('-').map(Number)
  return new Date(Date.UTC(y, m, 0, 12)).toISOString().slice(0, 10)
}

function ticketProduct(product: ShopProduct): TicketProduct {
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    imageUrl: product.imageUrl,
    options: product.variantOptions.length
      ? product.variants.map((v) => ({ variantId: v.id, name: v.title, price: v.price, left: v.stock }))
      : [{ name: 'Ticket', price: product.price, left: product.stock }],
    questions: product.customFields,
    ...(product.variantOptions.length ? {} : { left: product.stock }),
  }
}

/** Whether tickets can be bought at `now`, worked out from the event's settings and what's left. */
export function ticketsFor(doc: any, product: ShopProduct | null, now = new Date()): EventTickets {
  const t = doc?.tickets ?? {}
  const note = text(t.note)
  const startDay = maltaDay(doc.startDate)
  const over = maltaDay(now) > lastDay(startDay, doc.endDate ? maltaDay(doc.endDate) : undefined, doc.dateStatus === 'tentative')
  const calledOff = doc.status === 'cancelled' || doc.status === 'postponed'

  if (t.mode === 'free') return { state: calledOff || over ? 'none' : 'free', note }
  if (t.mode === 'external') return calledOff || over || !t.url ? { state: 'none' } : { state: 'external', url: String(t.url), buttonLabel: text(t.buttonLabel), note }
  if (t.mode !== 'online' || !product || product.type !== 'ticket') return { state: 'none' }

  const detail = ticketProduct(product)
  // Without a closing time, sales stop when the event starts (or at the end of its first day).
  const closesAt = t.salesEnd ? new Date(t.salesEnd) : maltaTimeToUTC(`${startDay}T${text(doc.startTime) ?? '23:59'}`)
  const base = {
    price: priceRange(product.variants, product.price),
    opensAt: t.salesStart ? new Date(t.salesStart).toISOString() : undefined,
    closesAt: closesAt.toISOString(),
    note,
    product: detail,
  }
  if (calledOff || over || !product.active || doc.dateStatus === 'tentative' || now >= closesAt) return { ...base, state: 'closed' }
  if (t.salesStart && now < new Date(t.salesStart)) return { ...base, state: 'soon' }
  if (!detail.options.some((o) => o.left === undefined || o.left > 0)) return { ...base, state: 'sold-out' }
  return { ...base, state: 'open' }
}

export async function mapEvent(doc: any, now = new Date()): Promise<ClubEvent> {
  const populated = object(doc.tickets?.product)
  const venue = object(doc.venue)
  const image = object(doc.image)
  const place = venue
    ? { name: String(venue.name), address: [text(venue.address), text(venue.locality)].filter(Boolean).join(', ') || undefined, mapUrl: text(venue.mapUrl) }
    : text(doc.location)
      ? { name: text(doc.location)! }
      : undefined
  return {
    id: String(doc.id),
    slug: String(doc.slug),
    title: String(doc.title ?? ''),
    category: isEventCategory(doc.category) ? doc.category : 'other',
    status: doc.status === 'cancelled' || doc.status === 'postponed' ? doc.status : 'scheduled',
    tentative: doc.dateStatus === 'tentative',
    startDay: maltaDay(doc.startDate),
    endDay: doc.endDate && maltaDay(doc.endDate) !== maltaDay(doc.startDate) ? maltaDay(doc.endDate) : undefined,
    startTime: text(doc.startTime),
    endTime: text(doc.endTime),
    dateLabel: text(doc.dateLabel),
    place,
    summary: text(doc.summary),
    description: doc.description ?? undefined,
    imageUrl: image?.url ?? undefined,
    imageSize: image?.width && image?.height ? { width: image.width, height: image.height } : undefined,
    tickets: ticketsFor(doc, populated ? await mapProduct(populated) : null, now),
  }
}

/** Every published event from the last year on, split into what's coming and what's been. */
export async function getEvents(): Promise<{ upcoming: ClubEvent[]; past: ClubEvent[] }> {
  const now = new Date()
  const today = maltaDay(now)
  // The day only, so the cached query is shared between requests.
  const from = new Date(`${today}T00:00:00Z`)
  from.setUTCFullYear(from.getUTCFullYear() - 1)
  const { docs } = await cachedFind({
    collection: 'events',
    where: { startDate: { greater_than_equal: from.toISOString() } },
    depth: 2,
    limit: 300,
    sort: 'startDate',
  })
  const events = await Promise.all(docs.map((d) => mapEvent(d, now)))
  const isOver = (e: ClubEvent) => lastDay(e.startDay, e.endDay, e.tentative) < today
  return { upcoming: events.filter((e) => !isOver(e)), past: events.filter(isOver).reverse() }
}

export async function getEventBySlug(slug: string): Promise<{ event: ClubEvent; doc: any } | null> {
  const { docs } = await cachedFind({ collection: 'events', where: { slug: { equals: slug } }, depth: 2, limit: 1 })
  return docs[0] ? { event: await mapEvent(docs[0]), doc: docs[0] } : null
}

/** The published event a ticket product belongs to, read fresh: checkout must not trust the cache. */
export async function findTicketEvent(payload: Payload, product: ShopProduct): Promise<{ id: string; slug: string; title: string; tickets: EventTickets } | null> {
  const where: Where = { and: [{ 'tickets.product': { equals: product.id } }, { 'tickets.mode': { equals: 'online' } }, { _status: { equals: 'published' } }] }
  const { docs } = await payload.find({ collection: 'events', where, depth: 0, limit: 1, sort: '-startDate' })
  const doc: any = docs[0]
  return doc ? { id: String(doc.id), slug: String(doc.slug), title: String(doc.title), tickets: ticketsFor(doc, product) } : null
}

/** Whether any published event sells tickets here, which keeps the cart and checkout reachable. */
export async function hasOnlineTickets(): Promise<boolean> {
  const { docs } = await cachedFind({ collection: 'events', where: { 'tickets.mode': { equals: 'online' } }, depth: 0, limit: 1 })
  return docs.length > 0
}

/** Date, time and place of the events in an order, for its email and receipt. */
export async function eventsForOrder(payload: Payload, items: any[]): Promise<ClubEvent[]> {
  const ids = [...new Set((items ?? []).map((line) => object(line?.event)?.id ?? line?.event).filter(Boolean).map(String))]
  if (!ids.length) return []
  const { docs } = await payload.find({ collection: 'events', where: { id: { in: ids } }, depth: 1, limit: ids.length, overrideAccess: true })
  // Only when and where matter here, so skip working out what's still on sale.
  return Promise.all(docs.map((d) => mapEvent({ ...d, tickets: undefined })))
}
