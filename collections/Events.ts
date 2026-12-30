import { slugField, ValidationError, type CollectionConfig } from 'payload'
import { collectionWriteAccess, publishedOrStaff } from '@/lib/auth/roles'
import { EVENT_CATEGORIES } from '@/lib/events/types'

const validTime = (value: unknown) => !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value)) || 'Use 24-hour time, e.g. 19:30.'
const sellsHere = (_: unknown, siblingData: any) => siblingData?.mode === 'online'

/** The club calendar: socials, nursery festivals, meetings, camps. Matches live in Fixtures. */
export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Event', plural: 'Events' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'startDate', 'dateStatus', 'category', 'status', '_status'],
    description: 'The club calendar shown at /events and in "Events" blocks. Matches come from Fixtures.',
  },
  defaultSort: 'startDate',
  versions: { drafts: true },
  access: {
    create: collectionWriteAccess('events'),
    delete: collectionWriteAccess('events'),
    read: publishedOrStaff,
    update: collectionWriteAccess('events'),
  },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, req }) => {
        const doc = { ...originalDoc, ...data }
        if (doc._status === 'draft') return data
        const errors: { path: string; message: string }[] = []
        if (doc.endDate && doc.startDate && new Date(doc.endDate) < new Date(doc.startDate)) {
          errors.push({ path: 'endDate', message: 'The last day is before the first.' })
        }
        if (doc.tickets?.mode === 'online') {
          if (doc.dateStatus === 'tentative') {
            errors.push({ path: 'tickets.mode', message: 'Fix the date before selling tickets: buyers need to know which day they are paying for.' })
          }
          const productId = doc.tickets.product?.id ?? doc.tickets.product
          // Two events sharing one product would share its stock, and an order couldn't tell them apart.
          const { docs } = productId
            ? await req.payload.find({
                collection: 'events',
                where: { and: [{ 'tickets.product': { equals: productId } }, { 'tickets.mode': { equals: 'online' } }, ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : [])] },
                depth: 0,
                limit: 1,
                req,
              })
            : { docs: [] }
          if (docs[0]) errors.push({ path: 'tickets.product', message: `These tickets already belong to "${docs[0].title}". Duplicate the ticket product and use the copy.` })
        }
        if (errors.length) throw new ValidationError({ collection: 'events', errors, req })
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField({ name: 'slug', required: true, position: 'sidebar', useAsSlug: 'title' }),
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'social',
      options: EVENT_CATEGORIES.map((c) => ({ ...c })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'scheduled',
      options: [
        { label: 'Going ahead', value: 'scheduled' },
        { label: 'Postponed', value: 'postponed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
      admin: { position: 'sidebar', description: 'Postponed and cancelled events stay on the calendar, marked, and stop selling tickets.' },
    },
    {
      name: 'dateStatus',
      label: 'Date',
      type: 'radio',
      required: true,
      defaultValue: 'fixed',
      options: [
        { label: 'Fixed', value: 'fixed' },
        { label: 'Tentative', value: 'tentative' },
      ],
      admin: { layout: 'horizontal' },
    },
    {
      name: 'dateLabel',
      label: 'Date shown on the site',
      type: 'text',
      admin: {
        condition: (_, siblingData) => siblingData?.dateStatus === 'tentative',
        placeholder: 'e.g. Mid-February',
        description: 'Shown instead of a day until the date is fixed. The year is added for you. Leave empty to show only the month.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          label: 'First day',
          type: 'date',
          required: true,
          index: true,
          admin: { width: '50%', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' }, description: 'For a tentative date, a best guess: it sets the event’s place in the calendar.' },
        },
        {
          name: 'endDate',
          label: 'Last day',
          type: 'date',
          admin: { width: '50%', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' }, description: 'Only if it runs over several days.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'startTime', label: 'Starts at', type: 'text', validate: validTime, admin: { width: '50%', placeholder: '19:30' } },
        { name: 'endTime', label: 'Ends at', type: 'text', validate: validTime, admin: { width: '50%', placeholder: '23:00' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'venue', type: 'relationship', relationTo: 'venues', admin: { width: '50%', description: 'One of the club’s usual venues.' } },
        {
          name: 'location',
          label: 'Or another place',
          type: 'text',
          admin: { width: '50%', placeholder: 'e.g. Teramo, Italy', description: 'Used when no venue is picked.' },
        },
      ],
    },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'summary', type: 'textarea', maxLength: 200, admin: { description: 'One or two sentences, shown in lists and search results.' } },
    { name: 'description', type: 'richText' },
    {
      name: 'tickets',
      type: 'group',
      fields: [
        {
          name: 'mode',
          label: 'How do people get in?',
          type: 'select',
          required: true,
          defaultValue: 'none',
          options: [
            { label: 'Say nothing about tickets', value: 'none' },
            { label: 'Sell tickets on this website', value: 'online' },
            { label: 'Free entry, no booking', value: 'free' },
            { label: 'Link to another page (a form, another site)', value: 'external' },
          ],
        },
        {
          name: 'product',
          label: 'Tickets',
          type: 'relationship',
          relationTo: 'products',
          filterOptions: () => ({ type: { equals: 'ticket' } }),
          validate: (value: unknown, { siblingData }: { siblingData: any }) =>
            siblingData?.mode !== 'online' || Boolean(value) || 'Pick or create the tickets to sell.',
          admin: {
            condition: sellsHere,
            description:
              'A product of type "Event ticket", holding the prices, how many are left and any question asked per ticket (e.g. a food preference). Use Variants for Adult and Child tickets. Press + to create it here.',
          },
        },
        {
          type: 'row',
          admin: { condition: sellsHere },
          fields: [
            {
              name: 'salesStart',
              label: 'Sales open',
              type: 'date',
              admin: { width: '50%', date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy, HH:mm' }, description: 'Empty: straight away.' },
            },
            {
              name: 'salesEnd',
              label: 'Sales close',
              type: 'date',
              admin: { width: '50%', date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy, HH:mm' }, description: 'Empty: when the event starts.' },
            },
          ],
        },
        {
          type: 'row',
          admin: { condition: (_, siblingData) => siblingData?.mode === 'external' },
          fields: [
            {
              name: 'url',
              label: 'Link',
              type: 'text',
              validate: (value: unknown, { siblingData }: { siblingData: any }) =>
                siblingData?.mode !== 'external' || /^(https?:\/\/|\/)/.test(String(value ?? '')) || 'Start with https:// or / for a page on this site.',
              admin: { width: '66%' },
            },
            { name: 'buttonLabel', type: 'text', admin: { width: '34%', placeholder: 'Book now' } },
          ],
        },
        {
          name: 'note',
          type: 'textarea',
          admin: {
            condition: (_, siblingData) => siblingData?.mode && siblingData.mode !== 'none',
            description: 'Shown by the tickets, e.g. "Children under 3 don’t need a ticket."',
          },
        },
        {
          name: 'sold',
          type: 'ui',
          admin: { condition: sellsHere, components: { Field: '@/components/admin/events/TicketsSold#TicketsSold' } },
        },
      ],
    },
  ],
}
