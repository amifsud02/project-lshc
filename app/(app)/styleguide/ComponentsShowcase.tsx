import type { ReactNode } from 'react'
import { ArrowRight, Plus } from 'lucide-react'

import PageHeader from '@/components/PageHeader/PageHeader'
import UpcomingMatches from '@/components/Fixture/UpcomingMatches/UpcomingMatches'
import Fixtures from '@/components/Fixture/Fixture'
import { MatchCard, MatchRow } from '@/components/Match/MatchCard'
import Footer from '@/components/Footer/Footer'
import Lineup from '@/components/Fixture/Lineup/Lineup'
import Standings from '@/components/Standings/Standings'
import CountdownTimer from '@/components/Countdown/CountdownTimerDynamic'
import NewsCarousel from '@/components/News/NewsCarousel/NewsCarousel'
import NewsCard from '@/components/News/NewsCard/NewsCard'
import PlayerCard from '@/components/PlayerCard/PlayerCard'
import { Partners } from '@/components/Partners/Partners'
import SponsorCard from '@/components/Sponsor/sponsorCard'
import sponsorStyles from '@/components/Sponsor/sponsors.module.css'
import JoinUs from '@/components/JoinUs/JoinUs'
import CtaBanner from '@/components/Blocks/CtaBanner'
import LinkCards from '@/components/Blocks/LinkCards'
import MediaText from '@/components/Blocks/MediaText'
import Stats from '@/components/Blocks/Stats'
import Steps from '@/components/Blocks/Steps'
import Faq from '@/components/Faq/Faq'
import ContactSection from '@/components/Contact/ContactSection'
import BlockTabs from '@/components/BlockRenderer/BlockTabs'
import StatusBadge from '@/components/Account/StatusBadge'
import ProductCard from '@/components/Shop/ProductCard'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

import {
  heroImage,
  kickOffIn,
  lineupFixture,
  newsPosts,
  partners,
  players,
  product,
  results,
  richText,
  standing,
  upcomingFixtures,
} from './sample-data'

export const COMPONENT_SECTIONS = [
  ['page-header', 'Page header'],
  ['hero', 'Hero'],
  ['match-card', 'Match card and row'],
  ['upcoming-matches', 'Upcoming matches'],
  ['results', 'Results list'],
  ['standings', 'Standings'],
  ['lineup', 'Line-ups'],
  ['countdown', 'Countdown'],
  ['news', 'News cards and carousel'],
  ['players', 'Player cards'],
  ['partners', 'Partners and sponsors'],
  ['cta', 'Calls to action'],
  ['content-blocks', 'Content blocks'],
  ['faq', 'FAQ'],
  ['tabs', 'Tabs'],
  ['contact', 'Contact form'],
  ['shop', 'Shop and account'],
  ['footer', 'Footer'],
  ['shadcn', 'shadcn primitives'],
] as const

type SectionId = (typeof COMPONENT_SECTIONS)[number][0]

/** One component on the page: a title bar naming its file, then the component at full width. */
function Specimen({ id, source, note, children }: { id: SectionId; source: string; note?: string; children: ReactNode }) {
  const label = COMPONENT_SECTIONS.find(([key]) => key === id)?.[1]
  return (
    <section id={id} className="sg-specimen" aria-labelledby={`${id}-title`}>
      <header className="sg-specimen__head parent">
        <h2 id={`${id}-title`} className="sg-specimen__title">{label}</h2>
        <code>{source}</code>
        {note ? <p className="sg-specimen__note">{note}</p> : null}
      </header>
      <div className="sg-specimen__body">{children}</div>
    </section>
  )
}

/** Labels a variant inside a specimen. */
const Variant = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="sg-variant">
    <p className="sg-variant__name parent">{name}</p>
    {children}
  </div>
)

export default async function ComponentsShowcase() {
  return (
    <div className="sg-components">
      <Specimen id="page-header" source="components/PageHeader/PageHeader.tsx" note="Inner variant, used at the top of every page except home. The landing variant is the hero below.">
        <PageHeader pageName="Fixtures and results" />
      </Specimen>

      <Specimen id="hero" source="components/Hero/Hero.tsx" note="Full-screen, as on the home page: title, two buttons (editable in the Hero block), and the club's next match along the bottom. Two slides, so it autoplays and shows the pause button.">
        <div className="sg-frame">
          <PageHeader
            variant="landing"
            title="La Salle"
            subtitle="Handball Club"
            slides={[
              { src: '/la-salle-hero.jpg', alt: 'La Salle men in a huddle' },
              { src: '/women-team-hero.jpg', alt: 'La Salle women team photo' },
            ]}
            nextMatch={upcomingFixtures[0]}
          />
        </div>
      </Specimen>

      <Specimen id="match-card" source="components/Match/MatchCard.tsx" note="One match design for the fixtures band, results and the fixtures page. Home team first; score when finished, time when not; games without La Salle are labelled.">
        <Variant name="Card on light: upcoming, result, other clubs">
          <section className="parent">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <MatchCard fixture={upcomingFixtures[0]} />
              <MatchCard fixture={results[0]} />
              <MatchCard fixture={results[2]} />
            </div>
          </section>
        </Variant>
        <Variant name="Card on dark: next match, then the rest">
          <div className="sg-frame sg-frame--band">
            <section className="parent">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <MatchCard fixture={upcomingFixtures[0]} tone="dark" highlight />
                <MatchCard fixture={upcomingFixtures[1]} tone="dark" />
                <MatchCard fixture={upcomingFixtures[2]} tone="dark" />
              </div>
            </section>
          </div>
        </Variant>
        <Variant name="Row">
          <section className="parent">
            <div className="flex flex-col gap-px bg-[var(--color-rule-soft)]">
              <MatchRow fixture={results[0]} />
              <MatchRow fixture={upcomingFixtures[2]} />
            </div>
          </section>
        </Variant>
      </Specimen>

      <Specimen id="upcoming-matches" source="components/Fixture/UpcomingMatches/UpcomingMatches.tsx">
        <Variant name="With team tabs">
          <UpcomingMatches title="Upcoming fixtures" fixtures={upcomingFixtures} limit={4} showCategoryFilter />
        </Variant>
        <Variant name="No tabs">
          <UpcomingMatches title="Upcoming fixtures" fixtures={upcomingFixtures.slice(0, 3)} limit={3} showCategoryFilter={false} />
        </Variant>
      </Specimen>

      <Specimen id="results" source="components/Fixture/Fixture.tsx" note="Finished matches show the score; upcoming ones show the time.">
        <section className="parent">
          <Fixtures showTitle data={[...results, upcomingFixtures[0]]} />
        </section>
      </Specimen>

      <Specimen id="standings" source="components/Standings/Standings.tsx">
        <section className="parent">
          <Standings showTitle data={standing} />
        </section>
      </Specimen>

      <Specimen id="lineup" source="components/Fixture/Lineup/Lineup.tsx" note="Goals with penalties, MVP, yellow card, two-minute suspensions and red card; the away side shows the empty state below.">
        <section className="parent">
          <Lineup
            homeTeam={lineupFixture.homeTeam}
            awayTeam={lineupFixture.awayTeam}
            homeLineup={lineupFixture.homeLineup}
            awayLineup={lineupFixture.awayLineup}
            isFinished
          />
        </section>
        <Variant name="Line-up not available">
          <section className="parent">
            <Lineup homeTeam={lineupFixture.homeTeam} awayTeam={lineupFixture.awayTeam} homeLineup={[]} awayLineup={[]} isFinished={false} />
          </section>
        </Variant>
      </Specimen>

      <Specimen id="countdown" source="components/Countdown/CountdownTimer.tsx" note="Shown on match pages before kick-off. Client-only, so it appears after load.">
        <div className="sg-frame sg-frame--dark">
          <CountdownTimer targetDate={kickOffIn(4.7)} />
        </div>
      </Specimen>

      <Specimen id="news" source="components/News/NewsCarousel + NewsCard" note="The second card has no image, so it shows the fallback image from Site Settings.">
        <NewsCarousel heading="Latest news" showViewAll>
          {newsPosts.map((p) => (
            <NewsCard key={p.id} data={p} />
          ))}
        </NewsCarousel>
      </Specimen>

      <Specimen id="players" source="components/PlayerCard/PlayerCard.tsx" note="With and without a photo.">
        <section className="parent">
          <h2 className="position-titles">Goalkeepers</h2>
          <ul className="playercard-showcase sg-players">
            <PlayerCard playerInfo={players[0]} profilePicture="/player-placeholder.png" />
            <PlayerCard playerInfo={players[1]} />
            <PlayerCard playerInfo={players[2]} profilePicture="/player-placeholder-women.png" />
          </ul>
        </section>
      </Specimen>

      <Specimen id="partners" source="components/Partners/Partners.tsx · components/Sponsor/sponsorCard.tsx">
        <Variant name="Partners strip">
          <Partners heading="Our partners" partners={partners} />
        </Variant>
        <Variant name="Sponsor cards">
          <section className="parent">
            <div className={sponsorStyles.sponsorWrapper}>
              {partners.slice(0, 3).map((p) => (
                <SponsorCard key={p.name} sponsorName={p.name} sponsorImage={p.src} sponsorLink="#" />
              ))}
            </div>
          </section>
        </Variant>
      </Specimen>

      <Specimen id="cta" source="components/JoinUs · components/Blocks/CtaBanner.tsx">
        <Variant name="Join us band">
          <JoinUs
            heading="Join La Salle Handball"
            body="From our nursery to the senior teams, there is a place for you at La Salle. Become a member and be part of the club."
            ctaLabel="Become a member"
            ctaLink="#"
          />
        </Variant>
        <Variant name="CTA banner, navy">
          <CtaBanner
            heading="Try a free session"
            body="Come to any training session for two weeks before you sign up."
            primary={{ label: 'Find a session', url: '#' }}
            secondary={{ label: 'Contact us', url: '#' }}
            tone="navy"
          />
        </Variant>
        <Variant name="CTA banner, light">
          <CtaBanner heading="Questions about the academy?" body="We reply within two working days." primary={{ label: 'Email us', url: '#' }} tone="light" />
        </Variant>
      </Specimen>

      <Specimen id="content-blocks" source="components/Blocks/*">
        <Variant name="Link cards">
          <LinkCards
            heading="Youth teams"
            intro="Every age group trains twice a week at the University Sports Hall."
            cards={[
              { eyebrow: 'Ages 5–8', title: 'Nursery', text: 'Games and ball skills.', url: '#' },
              { eyebrow: 'Ages 9–14', title: 'Academy', text: 'Technique and league matches.', url: '#' },
              { eyebrow: 'Ages 15–19', title: 'U17 and U19', text: 'The path to the first teams.', url: '#' },
            ]}
          />
        </Variant>
        <Variant name="Media and text, image right">
          <MediaText
            eyebrow="Our club"
            heading="An amateur club with a professional mentality"
            body={richText('Founded in 1998, La Salle fields men’s and women’s senior teams and a growing academy.')}
            image={heroImage}
            imagePosition="right"
            linkLabel="Read our history"
            linkUrl="#"
          />
        </Variant>
        <Variant name="Media and text, no image">
          <MediaText heading="Training times" body={richText('Sessions run Monday to Friday from 5 p.m.')} image={null} />
        </Variant>
        <Variant name="Stats">
          <Stats
            heading="The club in numbers"
            items={[
              { value: '1998', label: 'Founded' },
              { value: '12', label: 'Teams' },
              { value: '250+', label: 'Players' },
              { value: '9', label: 'League titles' },
            ]}
          />
        </Variant>
        <Variant name="Steps">
          <Steps
            heading="How to start playing"
            intro="Three steps from your first message to your first match."
            items={[
              { title: 'Get in touch', body: 'Tell us your age and experience.', linkLabel: 'Contact us', linkUrl: '#' },
              { title: 'Try a session', body: 'Train with the team for two weeks.' },
              { title: 'Register', body: 'Sign up and get your kit.' },
            ]}
          />
        </Variant>
      </Specimen>

      <Specimen id="faq" source="components/Faq/Faq.tsx">
        <Faq
          heading="Frequently asked questions"
          items={[
            { question: 'Do I need experience?', answer: 'No. Beginners join every age group.' },
            { question: 'What should I bring?', answer: 'Indoor shoes, a water bottle and sports clothes.' },
          ]}
          pagePath="/styleguide"
        />
      </Specimen>

      <Specimen id="tabs" source="components/BlockRenderer/BlockTabs.tsx">
        <section className="parent">
          <BlockTabs
            labels={['Men', 'Women', 'Youth']}
            panels={[
              <p key="m" className="lead">Men’s panel content.</p>,
              <p key="w" className="lead">Women’s panel content.</p>,
              <p key="y" className="lead">Youth panel content.</p>,
            ]}
          />
        </section>
      </Specimen>

      <Specimen id="contact" source="components/Contact/ContactSection.tsx" note="A working form: submitting it sends a real email.">
        <ContactSection heading="Contact us" intro="Questions about joining, sponsorship or matches." />
      </Specimen>

      <Specimen id="shop" source="components/Shop/ProductCard.tsx · components/Account/StatusBadge.tsx" note="Shop and account are switched off on the live site.">
        <section className="parent sg-row-wide">
          <div className="sg-product">
            <ProductCard product={product} />
          </div>
          <div className="sg__row">
            <StatusBadge status="paid" label="Paid" />
            <StatusBadge status="pending" label="Pending" />
            <StatusBadge status="cancelled" label="Cancelled" />
            <StatusBadge status="draft" label="Draft" />
          </div>
        </section>
      </Specimen>

      <Specimen id="footer" source="components/Footer/Footer.tsx" note="Explore lists the header's sections, then the footer's own links. Social links fall back to the club's accounts.">
        <Footer
          data={{
            clubName: 'La Salle Handball Club',
            tagline: 'An amateur club with a professional mentality.',
            menuLinks: [{ label: 'Gallery', href: '/news/gallery' }, { label: 'Membership', href: '/membership' }],
            social: {},
            contact: { email: 'info@lasallehandball.com' },
            copyright: `© ${new Date().getFullYear()} - La Salle Handball Club`,
          }}
          sections={[
            { label: 'Club', href: '/club/history' },
            { label: 'Teams', href: '/teams/men-first-team/all' },
            { label: 'Fixtures', href: '/fixtures' },
            { label: 'News', href: '/news' },
          ]}
        />
      </Specimen>

      <Specimen id="shadcn" source="components/ui/*" note="The base for new UI (Tailwind + shadcn).">
        <section className="parent sg-shadcn">
          <Variant name="Button: variants">
            <div className="sg__row">
              <Button>Default</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="link">Link</Button>
              <Button disabled>Disabled</Button>
            </div>
          </Variant>
          <Variant name="Button: sizes">
            <div className="sg__row">
              <Button size="xs">Extra small</Button>
              <Button size="sm">Small</Button>
              <Button>Default</Button>
              <Button size="lg">
                Large <ArrowRight data-icon="inline-end" />
              </Button>
              <Button size="icon-sm" aria-label="Add"><Plus /></Button>
              <Button size="icon" aria-label="Add"><Plus /></Button>
              <Button size="icon-lg" aria-label="Add"><Plus /></Button>
            </div>
          </Variant>
          <Variant name="Badge">
            <div className="sg__row">
              <Badge>Default</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="destructive">Destructive</Badge>
              <Badge variant="ghost">Ghost</Badge>
            </div>
          </Variant>
          <Variant name="Card">
            <Card className="max-w-sm">
              <CardHeader>
                <CardTitle>Membership 2026/27</CardTitle>
                <CardDescription>Includes a club T-shirt.</CardDescription>
              </CardHeader>
              <CardContent>€30 per season.</CardContent>
              <CardFooter>
                <Button>Join</Button>
              </CardFooter>
            </Card>
          </Variant>
          <Variant name="Form controls">
            <div className="grid max-w-md gap-4">
              <div className="grid gap-2">
                <Label htmlFor="sg-name">Name</Label>
                <Input id="sg-name" placeholder="Your name" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="sg-invalid">Email</Label>
                <Input id="sg-invalid" defaultValue="not-an-email" aria-invalid />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="sg-msg">Message</Label>
                <Textarea id="sg-msg" placeholder="Write a message" />
              </div>
              <RadioGroup defaultValue="men" aria-label="Team">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="men" id="sg-r-men" />
                  <Label htmlFor="sg-r-men">Men</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="women" id="sg-r-women" />
                  <Label htmlFor="sg-r-women">Women</Label>
                </div>
              </RadioGroup>
            </div>
          </Variant>
          <Variant name="Separator and breadcrumb">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink href="#">News</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbLink href="#">Match reports</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>La Salle 22–20 Phoenix</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <Separator className="my-4" />
          </Variant>
          <Variant name="Table">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Team</TableHead>
                  <TableHead className="text-right">Played</TableHead>
                  <TableHead className="text-right">Points</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {standing.rows.map((r) => (
                  <TableRow key={r.team.name}>
                    <TableCell>{r.team.name}</TableCell>
                    <TableCell className="text-right">{r.matchesPlayed}</TableCell>
                    <TableCell className="text-right">{r.points}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Variant>
        </section>
      </Specimen>
    </div>
  )
}
