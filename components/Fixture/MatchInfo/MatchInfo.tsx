import NewsCard from '@/components/News/NewsCard/NewsCard'
import type { News } from '@/payload-types'
import styles from './MatchInfo.module.css'

const categorySlug = (post: News) => (typeof post.category === 'object' ? post.category?.slug : undefined)

const isRoundUp = (post: News) => Boolean(post.mhaMatchIds?.length)

export const isMatchReport = (post: News) =>
  Boolean(post.mhaMatchId) || isRoundUp(post) || categorySlug(post) === 'match-reports'

const coverageLabel = (post: News): string => {
  if (isRoundUp(post)) return 'Weekly round-up'
  if (isMatchReport(post)) return 'Match report'
  if (categorySlug(post) === 'previews') return 'Preview'
  return (typeof post.category === 'object' ? post.category?.title : undefined) ?? 'News'
}

/** The match's preview and report, so the match page and the posts link to each other. */
export function MatchCoverage({ posts }: { posts: News[] }) {
  if (!posts.length) return null

  return (
    <section className={styles.section} aria-labelledby="match-coverage">
      <h2 id="match-coverage" className={styles.title}>
        Preview and report
      </h2>
      <div className={styles.coverage}>
        {posts.map((post) => (
          <div key={post.id}>
            <span className={styles.label}>{coverageLabel(post)}</span>
            <NewsCard data={post} />
          </div>
        ))}
      </div>
    </section>
  )
}
