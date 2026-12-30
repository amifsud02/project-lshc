import type { Payload } from 'payload'

/** The 2027 calendar of events, from the club's spreadsheet. Noon UTC is the same day in Malta all year. */
const day = (date: string) => `${date}T12:00:00.000Z`

const EVENTS_2027 = [
  { title: 'MHA Gozo Handball Nursery Festival', category: 'nursery', startDate: day('2027-01-10'), location: 'Gozo' },
  { title: 'Coaching Workshop with Borche', category: 'coaching', startDate: day('2027-02-15'), dateLabel: 'Mid-February' },
  { title: 'Annual General Meeting (AGM)', slug: 'annual-general-meeting-2027', category: 'administrative', startDate: day('2027-03-20') },
  { title: 'Spring Bingo Night', slug: 'spring-bingo-night-2027', category: 'social', startDate: day('2027-04-15'), dateLabel: 'Mid-April' },
  { title: 'Annual BBQ & Awards Night', slug: 'bbq-awards-night-2027', category: 'social', startDate: day('2027-07-03') },
  { title: 'Teramo Nursery Training Camp', slug: 'teramo-nursery-training-camp-2027', category: 'nursery', startDate: day('2027-07-10'), endDate: day('2027-07-17'), location: 'Teramo, Italy' },
  {
    title: 'Christmas Bingo Night',
    slug: 'christmas-bingo-night-2027',
    category: 'social',
    startDate: day('2027-11-28'),
    // Keeps it on the calendar until the end of the window while it's tentative.
    endDate: day('2027-12-07'),
    dateLabel: 'Late November / early December',
  },
]

/** Slugs left out above come from the title, with the year so next year's event gets its own. */
const slugFor = (e: { title: string; slug?: string }) => e.slug ?? `${e.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-2027`

/** Adds the events that aren't there yet, published. Never edits one that is. */
export async function seedEvents(payload: Payload): Promise<string[]> {
  const log: string[] = []
  for (const e of EVENTS_2027) {
    const slug = slugFor(e)
    const { totalDocs } = await payload.count({ collection: 'events', where: { slug: { equals: slug } } })
    if (totalDocs) {
      log.push(`kept     ${e.title}`)
      continue
    }
    await payload.create({
      collection: 'events',
      data: { ...e, slug, status: 'scheduled', dateStatus: e.dateLabel ? 'tentative' : 'fixed', tickets: { mode: 'none' }, _status: 'published' } as any,
    })
    log.push(`added    ${e.title}`)
  }
  return log
}

/** Puts the Events block on the home page (before the news) and "Events" in the main menu, once. */
export async function showEventsOnSite(payload: Payload): Promise<string[]> {
  const log: string[] = []

  const where = { slug: { equals: 'home' } }
  const { docs } = await payload.find({ collection: 'pages', where: { and: [where, { _status: { equals: 'published' } }] }, depth: 0, limit: 1 })
  const home: any = docs[0]
  const latest: any = home ? (await payload.find({ collection: 'pages', where, depth: 0, limit: 1, draft: true })).docs[0] : null
  if (!home) log.push('home     no published page with the slug "home"; add the Events block by hand')
  else if (home.layout?.some((b: any) => b.blockType === 'eventsSection')) log.push('home     already has the Events block')
  else if (latest?._status === 'draft') log.push('home     has unpublished changes, so it was left alone; add the Events block by hand')
  else {
    const layout: any[] = [...(home.layout ?? [])]
    const news = layout.findIndex((b) => b.blockType === 'newsSection')
    const block = { blockType: 'eventsSection', heading: 'Club events', layout: 'cards', source: 'upcoming', limit: 4, showViewAll: true }
    layout.splice(news >= 0 ? news : layout.length, 0, block)
    await payload.update({ collection: 'pages', id: home.id, data: { layout, _status: 'published' } as any })
    log.push('home     Events block added')
  }

  const header: any = await payload.findGlobal({ slug: 'header', depth: 0 })
  const links: any[] = [...(header.menuLinks ?? [])]
  if (!links.length) log.push('menu     is empty; add a link to /events by hand')
  else if (JSON.stringify(links).includes('"/events"')) log.push('menu     already links to /events')
  else {
    const fixtures = links.findIndex((l) => l.link?.url === '/fixtures')
    links.splice(fixtures >= 0 ? fixtures + 1 : links.length, 0, { link: { type: 'custom', url: '/events', label: 'Events' } })
    await payload.updateGlobal({ slug: 'header', data: { menuLinks: links } as any })
    log.push('menu     Events added')
  }
  return log
}
