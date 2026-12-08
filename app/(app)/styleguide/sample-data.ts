/**
 * Made-up data for the style guide. Nothing here is read from the CMS, so every
 * component renders the same way on any machine, with or without content.
 */
import type { NormalizedFixture, NormalizedLineupRow, NormalizedStanding } from '@/lib/utils/normalize/sports'
import type { Media, News } from '@/payload-types'
import type { ShopProduct } from '@/lib/shop/products'
import type { IPlayerCard } from '@/lib/types/player.type'

const CREST = '/lshc.png'

const day = (offsetDays: number, hour = 18, minute = 0) => {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() + offsetDays)
  d.setUTCHours(hour - 1, minute, 0, 0) // Malta is UTC+1 in winter
  return d.toISOString()
}

const row = (n: number, name: string, extra: Partial<NormalizedLineupRow> = {}): NormalizedLineupRow => ({
  id: `p${n}`,
  number: n,
  name,
  goals: 0,
  penaltyGoals: 0,
  penaltyAttempts: 0,
  mvp: false,
  yellowCard: null,
  suspensions: [],
  redCard: null,
  playerPath: null,
  ...extra,
})

const fixture = (
  id: string,
  home: string,
  away: string,
  offsetDays: number,
  opts: Partial<NormalizedFixture> = {},
): NormalizedFixture => ({
  id,
  slug: `styleguide-${id}`,
  startDate: day(offsetDays),
  venue: 'University Sports Hall (USH)',
  isFinished: offsetDays < 0,
  homeScore: 0,
  awayScore: 0,
  homeTeam: { name: home, logoUrl: /la salle/i.test(home) ? CREST : undefined },
  awayTeam: { name: away, logoUrl: /la salle/i.test(away) ? CREST : undefined },
  competition: { name: "Men's Premier League" },
  category: 'men',
  homeLineup: [],
  awayLineup: [],
  ...opts,
})

export const upcomingFixtures: NormalizedFixture[] = [
  fixture('u1', 'Kavallieri', 'La Salle Handball Club', 4),
  fixture('u2', 'La Salle Handball Club', 'Phoenix Handball Club', 11, { competition: { name: "Women's Premier League" }, category: 'women' }),
  fixture('u3', 'La Salle', 'Shooting Stars Handball Academy', 12, { competition: { name: 'U17 Boys League' }, category: 'youth' }),
  fixture('u4', 'Phoenix Handball Club', 'La Salle Handball Club', 18),
  fixture('u5', 'La Salle Handball Club', 'Aloysians', 25, { competition: { name: 'U19 Boys League' }, category: 'u19' }),
]

export const results: NormalizedFixture[] = [
  fixture('r1', 'La Salle Handball Club', 'Phoenix Handball Club', -3, { homeScore: 22, awayScore: 20 }),
  fixture('r2', 'Shooting Stars Handball Academy', 'La Salle', -10, { homeScore: 0, awayScore: 4, competition: { name: "U15 Boys' Cup" } }),
  fixture('r3', 'Team Haier', 'Eagles', -11, { homeScore: 25, awayScore: 24, competition: { name: "Men's Championship League" } }),
]

export const lineupFixture: NormalizedFixture = {
  ...results[0],
  homeLineup: [
    row(1, 'Matthew Fenech'),
    row(7, 'Alan Portelli', { goals: 7, penaltyGoals: 2, penaltyAttempts: 3, mvp: true }),
    row(11, 'Oueslati Khalifa', { goals: 4, mvp: true }),
    row(19, 'Neil Gruppetta', { goals: 3, yellowCard: "12'" }),
    row(77, 'Julian Seguna', { goals: 3, suspensions: ["34'"] }),
    row(23, 'Anthony Mifsud', { goals: 2 }),
  ],
  awayLineup: [
    row(12, 'Away Goalkeeper'),
    row(5, 'Away Back', { goals: 6 }),
    row(9, 'Away Wing', { goals: 5, redCard: "51'" }),
    row(14, 'Away Pivot', { goals: 4, suspensions: ["20'", "44'"] }),
  ],
}

export const standing: NormalizedStanding = {
  title: "Men's Premier League",
  rows: [
    { position: 1, team: { name: 'Phoenix Handball Club' }, matchesPlayed: 8, wins: 7, draws: 0, losses: 1, goalDifference: 48, points: 14 },
    { position: 2, team: { name: 'La Salle Handball Club', logoUrl: CREST }, matchesPlayed: 8, wins: 6, draws: 1, losses: 1, goalDifference: 31, points: 13 },
    { position: 3, team: { name: 'Kavallieri' }, matchesPlayed: 8, wins: 4, draws: 0, losses: 4, goalDifference: -2, points: 8 },
    { position: 4, team: { name: 'Aloysians' }, matchesPlayed: 8, wins: 1, draws: 1, losses: 6, goalDifference: -35, points: 3 },
  ],
}

export const players: IPlayerCard[] = [
  { number: 16, firstName: 'Matthew', lastName: 'Fenech', position: 'Goalkeeper' },
  { number: 19, firstName: 'Anthony', lastName: 'Mifsud', position: 'LinePlayer' },
  { number: 77, firstName: 'Julian', lastName: 'Seguna', position: 'Winger' },
]

const media = (url: string, alt: string): Media => ({ id: url, url, alt, width: 1600, height: 1000 }) as unknown as Media

const post = (id: string, title: string, daysAgo: number, image?: string): News =>
  ({
    id,
    title,
    slug: `styleguide-${id}`,
    publishedAt: day(-daysAgo),
    category: { id: 'c', title: 'Match reports', slug: 'match-reports' },
    featuredImage: image ? media(image, '') : null,
  }) as unknown as News

export const newsPosts: News[] = [
  post('n1', 'La Salle Leapmotor stage thrilling fightback to defeat Phoenix', 2, '/la-salle-hero.jpg'),
  post('n2', 'How to follow La Salle Handball this season', 9),
  post('n3', 'Women power to victory on a positive weekend for La Salle', 16, '/women-team-hero.jpg'),
  post('n4', 'U17 boys secure a spirited weekend win', 23),
]

export const partners = [
  { name: 'Il-Karrettun', src: '/sponsors/il-karrettun.png' },
  { name: 'Teamsport', src: '/sponsors/teamsport.png' },
  { name: 'Maypole', src: '/sponsors/maypole.png' },
  { name: 'Metalco', src: '/sponsors/metalco.png' },
  { name: 'Universal Air', src: '/sponsors/universal-air.png' },
]

export const heroImage = media('/la-salle-hero.jpg', 'La Salle players in a huddle')

/** A minimal Lexical document with one paragraph, as the CMS stores rich text. */
export const richText = (text: string) =>
  ({
    root: {
      type: 'root',
      version: 1,
      direction: 'ltr',
      format: '',
      indent: 0,
      children: [
        {
          type: 'paragraph',
          version: 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          textFormat: 0,
          children: [{ type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' }],
        },
      ],
    },
  }) as never

export const product: ShopProduct = {
  id: 'sg-shirt',
  slug: 'styleguide-shirt',
  title: 'Home shirt 2026/27',
  type: 'single',
  price: 3500,
  active: true,
  imageUrl: '/women-team-hero.jpg',
  gallery: [],
  variantOptions: [{ name: 'Size', values: ['S', 'M', 'L'] }],
  variants: [],
  customFields: [],
  unitTemplates: [],
}

export const kickOffIn = (days: number) => new Date(Date.now() + days * 86_400_000).getTime()
