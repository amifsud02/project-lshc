import type { Block } from 'payload'

export const HeroBlock: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  labels: {
    singular: 'Hero',
    plural: 'Heroes',
  },
  admin: {
    images: {
      thumbnail: { url: '/blocks/hero.webp', alt: 'Full-screen photo slider with the club title and social links' },
    },
  },
  fields: [
    {
      name: 'title',
      type: 'richText',
      admin: {
        description: 'Hero title. Leave empty to fall back to the default title.',
      },
    },
    {
      name: 'slides',
      type: 'array',
      admin: {
        description: 'Leave empty to fall back to component defaults.',
      },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text' },
      ],
    },
    {
      name: 'buttons',
      type: 'array',
      maxRows: 2,
      admin: {
        description: 'Up to two buttons under the title. Leave empty for "Become a member" and "Fixtures and results".',
      },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        {
          name: 'style',
          type: 'select',
          defaultValue: 'primary',
          options: [
            { label: 'Primary (white)', value: 'primary' },
            { label: 'Secondary (outline)', value: 'secondary' },
          ],
        },
      ],
    },
    {
      name: 'showNextMatch',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: "Show La Salle's next scheduled match along the bottom of the hero.",
      },
    },
  ],
}
