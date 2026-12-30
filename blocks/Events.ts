import type { Block } from 'payload'
import { EVENT_CATEGORIES } from '@/lib/events/types'

const listsUpcoming = (_: unknown, siblingData: any) => siblingData?.source !== 'chosen'

export const EventsBlock: Block = {
  slug: 'eventsSection',
  interfaceName: 'EventsSectionBlock',
  labels: { singular: 'Events', plural: 'Events' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Club events' },
    { name: 'intro', type: 'textarea' },
    {
      type: 'row',
      fields: [
        {
          name: 'layout',
          type: 'select',
          defaultValue: 'cards',
          options: [
            { label: 'Cards, like the news', value: 'cards' },
            { label: 'List, like the results', value: 'list' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'source',
          label: 'Which events',
          type: 'select',
          defaultValue: 'upcoming',
          options: [
            { label: 'Next events, updated by itself', value: 'upcoming' },
            { label: 'Events I pick', value: 'chosen' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'events',
      type: 'relationship',
      relationTo: 'events',
      hasMany: true,
      admin: { condition: (_, siblingData) => siblingData?.source === 'chosen', description: 'In the order shown. Each one disappears once it is over.' },
    },
    {
      name: 'categories',
      type: 'select',
      hasMany: true,
      options: EVENT_CATEGORIES.map((c) => ({ ...c })),
      admin: { condition: listsUpcoming, description: 'Leave empty for every type.' },
    },
    { name: 'onlyWithTickets', label: 'Only events with tickets on sale', type: 'checkbox', defaultValue: false, admin: { condition: listsUpcoming } },
    { name: 'limit', type: 'number', defaultValue: 4, min: 1, max: 12, admin: { condition: listsUpcoming } },
    { name: 'showViewAll', label: 'Show the "All events" link', type: 'checkbox', defaultValue: true },
  ],
}
