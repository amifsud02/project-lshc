'use client'

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import styles from './NewsCarousel.module.css'

type Props = {
  heading: string
  showViewAll?: boolean
  /** One news card per slide. */
  children: ReactNode
}

/** Posts in a row that scrolls sideways: swipe on phones, arrows on wider screens. */
export default function NewsCarousel({ heading, showViewAll, children }: Props) {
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
    updateScroll()
    const observer = new ResizeObserver(updateScroll)
    observer.observe(el)
    return () => observer.disconnect()
  }, [updateScroll])

  const scrollBySlide = (direction: 1 | -1) => {
    const el = trackRef.current
    const slide = el?.querySelector('li')
    if (!el || !slide) return
    el.scrollBy({ left: direction * slide.getBoundingClientRect().width, behavior: 'smooth' })
  }

  return (
    <section className={`parent ${styles.section}`} aria-roledescription="carousel" aria-label={heading}>
      <div className={styles.header}>
        <h2 className={styles.title}>{heading}</h2>
        <div className={styles.actions}>
          {showViewAll ? (
            <Link href="/news" className={styles.viewAll}>
              View all
            </Link>
          ) : null}
          {canScroll.back || canScroll.forward ? (
            <div className={styles.arrows}>
              <button
                type="button"
                className={styles.arrow}
                onClick={() => scrollBySlide(-1)}
                disabled={!canScroll.back}
                aria-label="Previous posts"
              >
                <ChevronLeft />
              </button>
              <button
                type="button"
                className={styles.arrow}
                onClick={() => scrollBySlide(1)}
                disabled={!canScroll.forward}
                aria-label="Next posts"
              >
                <ChevronRight />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <ul ref={trackRef} className={styles.track} onScroll={updateScroll}>
        {Children.map(children, (child) => (
          <li className={styles.slide}>{child}</li>
        ))}
      </ul>
    </section>
  )
}
