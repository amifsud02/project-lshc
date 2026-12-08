import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/lib/utils'
import { venueName } from '@/lib/fixtures/venues'
import { teamInitials, type NormalizedFixture, type NormalizedTeam } from '@/lib/utils/normalize/sports'

/**
 * One match, used everywhere a match is listed: the home page fixtures band,
 * latest results and the fixtures page.
 *
 * - Home team first, away team second, always.
 * - Crest, or the team's initials when it has none.
 * - Score when finished, kick-off time when not; the date is shown once.
 * - Games La Salle is not playing in carry an "Other clubs" label.
 * - The whole card is one link to the match page.
 */

const TZ = 'Europe/Malta'
const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: TZ, ...opts }).format(new Date(iso))

export const isClubTeam = (name: string) => /la\s*salle/i.test(name)
export const isClubMatch = (f: NormalizedFixture) => isClubTeam(f.homeTeam.name) || isClubTeam(f.awayTeam.name)

export function matchWhen(iso: string) {
  const time = fmt(iso, { hour: '2-digit', minute: '2-digit', hour12: false })
  return {
    date: fmt(iso, { weekday: 'short', day: 'numeric', month: 'short' }),
    longDate: fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    // The MHA sync stores a missing throw-off time as midnight.
    time: time === '00:00' ? 'Time TBC' : time,
  }
}

type Tone = 'light' | 'dark'

export function Crest({ team, size = 40, tone = 'light' }: { team: NormalizedTeam; size?: number; tone?: Tone }) {
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-extrabold',
        team.logoUrl ? 'bg-white' : tone === 'dark' ? 'bg-white/10 text-white' : 'bg-ink/5 text-ink',
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.32) }}
      aria-hidden="true"
    >
      {team.logoUrl ? (
        <Image src={team.logoUrl} alt="" fill sizes={`${size}px`} className="object-contain p-[2px]" />
      ) : (
        teamInitials(team.name) || '?'
      )}
    </span>
  )
}

function TeamLine({ team, score, tone, winner }: { team: NormalizedTeam; score?: number; tone: Tone; winner?: boolean }) {
  const club = isClubTeam(team.name)
  return (
    <div className="flex items-center gap-3">
      <Crest team={team} size={32} tone={tone} />
      <span
        className={cn(
          'min-w-0 flex-1 truncate text-base',
          club ? 'font-extrabold' : 'font-semibold',
          tone === 'dark' ? (club ? 'text-white' : 'text-white/75') : 'text-ink',
        )}
      >
        {team.name}
      </span>
      {score !== undefined ? (
        <span
          className={cn(
            'numbers min-w-8 text-right text-xl font-extrabold tabular-nums',
            tone === 'dark' ? 'text-white' : 'text-ink',
            winner === false && 'opacity-50',
          )}
        >
          {score}
        </span>
      ) : null}
    </div>
  )
}

function Kicker({ fixture, tone }: { fixture: NormalizedFixture; tone: Tone }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={cn(
          'text-xs font-extrabold tracking-[0.04em] uppercase',
          tone === 'dark' ? 'text-white/70' : 'text-club',
        )}
      >
        {fixture.competition?.name ?? 'Match'}
      </span>
      {!isClubMatch(fixture) ? (
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-xs font-semibold',
            tone === 'dark' ? 'bg-white/15 text-white' : 'bg-ink/5 text-ink',
          )}
        >
          Other clubs
        </span>
      ) : null}
    </div>
  )
}

const label = (f: NormalizedFixture, when: ReturnType<typeof matchWhen>) =>
  f.isFinished
    ? `Match report: ${f.homeTeam.name} ${f.homeScore}, ${f.awayTeam.name} ${f.awayScore}, ${when.longDate}`
    : `Match centre: ${f.homeTeam.name} v ${f.awayTeam.name}, ${when.longDate} at ${when.time}`

/** A card for the fixtures band: teams stacked, details underneath. */
export function MatchCard({
  fixture,
  tone = 'light',
  highlight = false,
  className,
}: {
  fixture: NormalizedFixture
  tone?: Tone
  /** The next match: drawn in club blue. */
  highlight?: boolean
  className?: string
}) {
  const when = matchWhen(fixture.startDate)
  const venue = venueName(fixture.venue)
  const finished = fixture.isFinished
  return (
    <Link
      href={`/fixtures/${fixture.slug}`}
      aria-label={label(fixture, when)}
      className={cn(
        'group flex h-full flex-col gap-4 border p-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
        tone === 'dark'
          ? highlight
            ? 'border-transparent bg-[var(--color-club-bright)] text-white hover:brightness-110 focus-visible:outline-white'
            : 'border-white/15 bg-white/[0.03] text-white hover:bg-white/[0.08] focus-visible:outline-white'
          : 'border-rule bg-paper text-ink hover:border-club focus-visible:outline-club',
        className,
      )}
    >
      <Kicker fixture={fixture} tone={tone} />
      <div className="flex flex-col gap-2">
        <TeamLine team={fixture.homeTeam} tone={tone} score={finished ? fixture.homeScore : undefined} winner={finished ? fixture.homeScore >= fixture.awayScore : undefined} />
        <TeamLine team={fixture.awayTeam} tone={tone} score={finished ? fixture.awayScore : undefined} winner={finished ? fixture.awayScore >= fixture.homeScore : undefined} />
      </div>
      <div className={cn('mt-auto flex flex-col gap-0.5 text-sm', tone === 'dark' ? 'text-white/75' : 'text-[var(--color-text-muted)]')}>
        <time dateTime={fixture.startDate} className={cn('font-bold', tone === 'dark' ? 'text-white' : 'text-ink')}>
          {when.date}
          {finished ? null : ` · ${when.time}`}
        </time>
        {venue ? <span className="truncate">{venue}</span> : null}
      </div>
      <span
        aria-hidden="true"
        className={cn(
          'text-sm font-bold underline-offset-4 group-hover:underline',
          tone === 'dark' ? 'text-white' : 'text-club',
        )}
      >
        {finished ? 'Match report' : 'Match centre'} →
      </span>
    </Link>
  )
}

/**
 * A row for results and fixture lists: home team on the left, away team on
 * the right, score or time in the middle. Stacks into card order on phones.
 */
export function MatchRow({ fixture }: { fixture: NormalizedFixture }) {
  const when = matchWhen(fixture.startDate)
  const finished = fixture.isFinished
  const venue = venueName(fixture.venue)
  const name = (team: NormalizedTeam) => (
    <span className={cn('min-w-0 text-sm uppercase md:text-base', isClubTeam(team.name) ? 'font-extrabold' : 'font-semibold')}>
      {team.name}
    </span>
  )
  return (
    <Link
      href={`/fixtures/${fixture.slug}`}
      aria-label={label(fixture, when)}
      className="group grid grid-cols-[1fr_auto_1fr] items-center gap-3 bg-paper px-4 py-4 text-ink transition-colors hover:bg-[var(--color-paper-soft)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-club md:gap-6 md:px-8"
    >
      <div className="flex flex-col items-center gap-2 text-center md:flex-row md:justify-end md:text-right">
        <span className="order-2 md:order-1">{name(fixture.homeTeam)}</span>
        <span className="order-1 md:order-2"><Crest team={fixture.homeTeam} size={48} /></span>
      </div>

      <div className="flex min-w-28 flex-col items-center gap-1 text-center">
        <Kicker fixture={fixture} tone="light" />
        <span className="numbers bg-club px-3 py-1 text-lg font-extrabold text-white tabular-nums md:text-xl">
          {finished ? `${fixture.homeScore} – ${fixture.awayScore}` : when.time}
        </span>
        <time dateTime={fixture.startDate} className="text-xs font-semibold text-[var(--color-text-muted)]">
          {when.date}
          {venue ? <span className="hidden md:inline"> · {venue}</span> : null}
        </time>
        <span aria-hidden="true" className="text-xs font-bold text-club underline-offset-4 group-hover:underline">
          {finished ? 'Match report' : 'Match centre'}
        </span>
      </div>

      <div className="flex flex-col items-center gap-2 text-center md:flex-row md:text-left">
        <Crest team={fixture.awayTeam} size={48} />
        {name(fixture.awayTeam)}
      </div>
    </Link>
  )
}
