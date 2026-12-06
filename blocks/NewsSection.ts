import type { Block } from 'payload'

export const NewsSectionBlock: Block = {
  slug: 'newsSection',
  interfaceName: 'NewsSectionBlock',
  labels: {
    singular: 'News Section',
    plural: 'News Sections',
  },
  admin: {
    images: {
      thumbnail: { url: '/blocks/newssection.webp', alt: 'Latest news cards in a two-column grid with a View all link' },
    },
  },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Latest News' },
    {
      name: 'layout',
      type: 'select',
      defaultValue: 'carousel',
      options: [
        { label: 'Carousel', value: 'carousel' },
        { label: 'Grid', value: 'grid' },
        { label: 'List', value: 'list' },
        { label: 'Featured + Grid', value: 'featured' },
      ],
    },
    { name: 'limit', type: 'number', defaultValue: 6, min: 1, max: 24 },
    {
      name: 'tags',
      type: 'array',
      admin: { description: 'Only show posts matching any of these tags. Leave empty for all.' },
      fields: [{ name: 'tag', type: 'text', required: true }],
    },
    {
      name: 'showViewAll',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Show a "View all news" link.' },
    },
  ],
}
