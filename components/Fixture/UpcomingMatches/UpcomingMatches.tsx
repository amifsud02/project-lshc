'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import styles from './UpcomingMatches.module.css'
import type { NormalizedFixture } from '@/lib/utils/normalize/sports'
import {
  FIXTURE_CATEGORIES,
  FIXTURE_CATEGORY_LABELS,
  type FixtureCategory,
} from '@/lib/fixtures/categories'
import { MatchCard } from '@/components/Match/MatchCard'

type Props = {
  title?: string
  fixtures: NormalizedFixture[]
  /** Cards per tab (or in total without tabs). */
  limit: number
  showCategoryFilter: boolean
}

export default function UpcomingMatches({ title, fixtures, limit, showCategoryFilter }: Props) {
  const categories = useMemo(
    () => FIXTURE_CATEGORIES.filter((c) => fixtures.some((f) => f.category === c)),
    [fixtures],
  )
  const showTabs = showCategoryFilter && categories.length > 1
  const [selected, setSelected] = useState<FixtureCategory | undefined>(categories[0])

  const visible = useMemo(() => {
    const list = showTabs ? fixtures.filter((f) => f.category === selected) : fixtures
    return list.slice(0, limit)
  }, [fixtures, limit, selected, showTabs])

  const trackRef = useRef<HTMLUListElement>(null)
  const [canScroll, setCanScroll] = useState({ back: false, forward: false })

  const updateScroll = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setCanScroll({
      back: el.scrollLeft > 4,
      forward: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    })
  }, [])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    el.scrollTo({ left: 0 })
    updateScroll()
    const observer = new ResizeObserver(updateScroll)
    observer.observe(el)
    return () => observer.disconnect()
  }, [visible, updateScroll])

  const scrollByCard = (direction: 1 | -1) => {
    const el = trackRef.current
    const card = el?.querySelector('li')
    if (!el || !card) return
    el.scrollBy({ left: direction * card.getBoundingClientRect().width, behavior: 'smooth' })
  }

  return (
    <section className={styles.section}>
      <div className="parent">
        <div className={styles.header}>
          <div className={styles.headings}>
            {title ? <h2 className={styles.title}>{title}</h2> : null}
            {showTabs ? (
              <div className={styles.tabs} role="tablist" aria-label="Team">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={c === selected}
                    className={`${styles.tab} ${c === selected ? styles.tabActive : ''}`}
                    onClick={() => setSelected(c)}
                  >
                    {FIXTURE_CATEGORY_LABELS[c]}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {canScroll.back || canScroll.forward ? (
            <div className={styles.arrows}>
              <button
                type="button"
                className={styles.arrow}
                onClick={() => scrollByCard(-1)}
                disabled={!canScroll.back}
                aria-label="Previous matches"
              >
                <ChevronLeft />
              </button>
              <button
                type="button"
                className={styles.arrow}
                onClick={() => scrollByCard(1)}
                disabled={!canScroll.forward}
                aria-label="Next matches"
              >
                <ChevronRight />
              </button>
            </div>
          ) : null}
        </div>

        {visible.length === 0 ? (
          <p className={styles.empty}>No upcoming matches scheduled yet.</p>
        ) : (
          <ul ref={trackRef} className={styles.track} onScroll={updateScroll}>
            {visible.map((fixture, i) => (
              <li key={fixture.id} className={styles.card}>
                <MatchCard fixture={fixture} tone="dark" highlight={i === 0} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
