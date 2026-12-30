import { getPayload } from 'payload'
import { NextResponse } from 'next/server'
import config from '@payload-config'
import { findTicketEvent } from '@/lib/events/data'
import { getProductBySlug } from '@/lib/shop/products'
import { paths } from '@/lib/seo/site'

/** GET /tickets/<product slug>: the cart knows a ticket's product, so this leads on to its event. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const product = await getProductBySlug((await params).slug)
  const event = product && (await findTicketEvent(await getPayload({ config }), product))
  // Relative, so the browser stays on the public host (see /api/preview).
  return new NextResponse(null, { status: 307, headers: { Location: event ? `${paths.event(event.slug)}#tickets` : paths.events } })
}
