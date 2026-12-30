// Client-safe. What an event looks like on the site, and how its dates and ticket sales read.
import type { CustomFieldDef } from '@/lib/shop/types'

export const EVENT_CATEGORIES = [
  { value: 'nursery', label: 'Nursery' },
  { value: 'coaching', label: 'Coaching' },
  { value: 'administrative', label: 'Administrative' },
  { value: 'social', label: 'Social' },
  { value: 'other', label: 'Other' },
] as const

export type EventCategory = (typeof EVENT_CATEGORIES)[number]['value']

export const isEventCategory = (value: unknown): value is EventCategory => EVENT_CATEGORIES.some((c) => c.value === value)
export const categoryLabel = (value: EventCategory) => EVENT_CATEGORIES.find((c) => c.value === value)?.label ?? value

/** One kind of ticket on sale, e.g. "Adult". */
export type TicketOption = {
  /** The product variant; unset when the event has a single kind of ticket. */
  variantId?: string
  name: string
  price: number
  /** Tickets left; undefined when there's no limit. */
  left?: number
}

/** What is needed to put this event's tickets in the cart. */
export type TicketProduct = {
  id: string
  slug: string
  title: string
  imageUrl?: string
  options: TicketOption[]
  /** Asked for every ticket, e.g. a food preference. */
  questions: CustomFieldDef[]
  /** Tickets left across all kinds, when the limit is on the event as a whole. */
  left?: number
}

/**
 * `soon`, `open`, `sold-out` and `closed` are for tickets sold on this site; `closed` also covers
 * an event that is cancelled or over.
 */
export type TicketState = 'none' | 'free' | 'external' | 'soon' | 'open' | 'sold-out' | 'closed'

export type EventTickets = {
  state: TicketState
  /** Cheapest and dearest ticket, in cents. */
  price?: { min: number; max: number }
  opensAt?: string
  closesAt?: string
  url?: string
  buttonLabel?: string
  note?: string
  product?: TicketProduct
}

export type ClubEvent = {
  id: string
  slug: string
  title: string
  category: EventCategory
  status: 'scheduled' | 'postponed' | 'cancelled'
  tentative: boolean
  /** Calendar days in Malta, as YYYY-MM-DD. For a tentative event these are only a guide. */
  startDay: string
  endDay?: string
  /** "19:30" */
  startTime?: string
  endTime?: string
  /** Shown instead of the day while the date is tentative, e.g. "Mid-February". */
  dateLabel?: string
  place?: { name: string; address?: string; mapUrl?: string }
  summary?: string
  description?: unknown
  imageUrl?: string
  /** Its own size, so a poster can be shown whole. */
  imageSize?: { width: number; height: number }
  tickets: EventTickets
}

type DateParts = Pick<ClubEvent, 'startDay' | 'endDay' | 'tentative' | 'dateLabel' | 'startTime' | 'endTime'>

// Noon UTC is the same calendar day in Malta all year.
const fmt = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(new Date(`${day}T12:00:00Z`))

export const monthKey = (event: Pick<ClubEvent, 'startDay'>) => event.startDay.slice(0, 7)
export const monthName = (key: string) => fmt(`${key}-01`, { month: 'long' })
export const shortMonth = (key: string) => fmt(`${key}-01`, { month: 'short' })

/** The date tile: "10" / "Jan" / "Sun", "10–17" / "Jul", or just the month while it's tentative. */
export function dateTile(event: DateParts): { day?: string; month: string; weekday?: string } {
  const month = fmt(event.startDay, { month: 'short' })
  if (event.tentative) return { month }
  const day = String(Number(event.startDay.slice(8)))
  if (!event.endDay) return { day, month, weekday: fmt(event.startDay, { weekday: 'short' }) }
  // A range that runs into the next month shows its first day only; the text next to it has the rest.
  return event.endDay.slice(0, 7) === event.startDay.slice(0, 7) ? { day: `${day}–${Number(event.endDay.slice(8))}`, month } : { day, month }
}

/** "Saturday 3 July 2027", "10–17 July 2027" or "Mid-February 2027". */
export function dateText(event: DateParts): string {
  const year = event.startDay.slice(0, 4)
  if (event.tentative) return `${event.dateLabel || fmt(event.startDay, { month: 'long' })} ${year}`
  if (!event.endDay) return fmt(event.startDay, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '')
  const end = fmt(event.endDay, { day: 'numeric', month: 'long', year: 'numeric' })
  if (event.endDay.slice(0, 7) === event.startDay.slice(0, 7)) return `${Number(event.startDay.slice(8))}–${end}`
  return `${fmt(event.startDay, { day: 'numeric', month: 'long' })} – ${end}`
}

/** "19:30" or "19:30–23:00". */
export const timeText = (event: DateParts) =>
  event.tentative || !event.startTime ? undefined : event.endTime ? `${event.startTime}–${event.endTime}` : event.startTime

/** "Sat 1 May at 09:00", for when sales open or close. */
export const momentText = (iso: string) => {
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Malta', ...o }).format(new Date(iso))
  return `${part({ weekday: 'short', day: 'numeric', month: 'long' }).replace(',', '')} at ${part({ hour: '2-digit', minute: '2-digit', hour12: false })}`
}

/** What a list says about an event's tickets, in a few words. */
export function ticketLabel(tickets: EventTickets, formatPrice: (cents: number) => string): string | undefined {
  switch (tickets.state) {
    case 'open':
      return tickets.price ? `${tickets.price.min === tickets.price.max ? '' : 'From '}${tickets.price.min ? formatPrice(tickets.price.min) : 'Free'}` : undefined
    case 'soon':
      return tickets.opensAt ? `Tickets from ${momentText(tickets.opensAt)}` : 'Tickets soon'
    case 'sold-out':
      return 'Sold out'
    case 'closed':
      return 'Ticket sales closed'
    case 'free':
      return 'Free entry'
    default:
      return undefined
  }
}
