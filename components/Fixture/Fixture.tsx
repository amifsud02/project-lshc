import styles from './Fixture.module.css'
import { MatchRow } from '@/components/Match/MatchCard'
import type { NormalizedFixture } from '@/lib/utils/normalize/sports'

/** A list of matches as rows (results, the fixtures page). Each row is components/Match/MatchCard's MatchRow. */
const Fixtures = ({
  showTitle,
  data,
}: {
  showTitle: boolean
  data: NormalizedFixture[]
}) => {
  return (
    <section className={styles.matchContainer}>
      {showTitle && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
          }}
        >
          <h2 className={styles.sectionTitle}>Fixtures</h2>
        </div>
      )}
      <div className={styles.matchWrapper}>
        {data.map((fixture) => (
          <MatchRow key={fixture.id} fixture={fixture} />
        ))}
      </div>
    </section>
  )
}

export default Fixtures
