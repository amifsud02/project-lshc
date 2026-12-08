import Link from 'next/link'
import styles from './footer.module.css'
import type { NavLink, NormalizedFooter } from '@/lib/utils/normalize/globals'
import { venueName } from '@/lib/fixtures/venues'

const DEFAULT_FOOTER: NormalizedFooter = {
  clubName: 'La Salle Handball Club',
  tagline: 'An amateur club with a professional mentality.',
  menuLinks: [],
  social: {
    facebook: 'https://www.facebook.com/LaSalleHandball/',
    instagram: 'https://www.instagram.com/lasallehandball/?hl=en',
    tiktok: 'http://www.tiktok.com/@lasallehandball',
  },
  contact: {
    email: 'info@lasallehandball.com',
    phone: '+35699447991',
  },
  copyright: `© ${new Date().getFullYear()} - La Salle Handball Club`,
}

const Footer: React.FC<{ data?: NormalizedFooter; sections?: NavLink[] }> = ({ data, sections = [] }) => {
  const d = data ?? DEFAULT_FOOTER
  // Social links fall back to the club's accounts when Footer settings leave them empty.
  const social = {
    facebook: d.social.facebook || DEFAULT_FOOTER.social.facebook,
    instagram: d.social.instagram || DEFAULT_FOOTER.social.instagram,
    tiktok: d.social.tiktok || DEFAULT_FOOTER.social.tiktok,
  }
  // Main site sections (from the header menu) first, then the footer's own links, without repeats.
  const seen = new Set<string>()
  const links = [...sections, ...d.menuLinks].filter((l) => {
    if (!l.href || seen.has(l.href)) return false
    seen.add(l.href)
    return true
  })
  const homeVenue = venueName('USH')
  const phoneHref = d.contact.phone ? `tel:${d.contact.phone.replace(/\s+/g, '')}` : null

  return (
    <footer>
      <div className={styles.footer}>
        <div className={`${styles.footerContent} parent`}>
          <div className={`${styles.fc40} ${styles.fcFlex} ${styles.fcWs}`}>
            <div className={styles.footerTitle}>{d.clubName}</div>
            {d.tagline ? <div>{d.tagline}</div> : null}

            <ul className={styles.socialLinks}>
              {social.facebook ? (
                <li>
                  <a
                    className={styles.fbIcon}
                    href={social.facebook}
                    rel="noopener noreferrer"
                    target="_blank"
                    aria-label="La Salle Handball on Facebook (opens in a new tab)"
                    style={{ display: 'block', width: '25px', height: '25px' }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img" width="1em" height="1em" preserveAspectRatio="xMidYMid meet" viewBox="0 0 24 24"><path fill="white" d="M12.001 2.002c-5.522 0-9.999 4.477-9.999 9.999c0 4.99 3.656 9.126 8.437 9.879v-6.988h-2.54v-2.891h2.54V9.798c0-2.508 1.493-3.891 3.776-3.891c1.094 0 2.24.195 2.24.195v2.459h-1.264c-1.24 0-1.628.772-1.628 1.563v1.875h2.771l-.443 2.891h-2.328v6.988C18.344 21.129 22 16.992 22 12.001c0-5.522-4.477-9.999-9.999-9.999z" /></svg>
                  </a>
                </li>
              ) : null}
              {social.instagram ? (
                <li>
                  <a
                    className={styles.instaIcon}
                    href={social.instagram}
                    rel="noopener noreferrer"
                    target="_blank"
                    aria-label="La Salle Handball on Instagram (opens in a new tab)"
                    style={{ display: 'block', width: '25px', height: '25px' }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img" width="1em" height="1em" preserveAspectRatio="xMidYMid meet" viewBox="0 0 24 24"><path fill="white" d="M11.999 7.377a4.623 4.623 0 1 0 0 9.248a4.623 4.623 0 0 0 0-9.248zm0 7.627a3.004 3.004 0 1 1 0-6.008a3.004 3.004 0 0 1 0 6.008z" /><circle cx="16.806" cy="7.207" r="1.078" fill="white" /><path fill="white" d="M20.533 6.111A4.605 4.605 0 0 0 17.9 3.479a6.606 6.606 0 0 0-2.186-.42c-.963-.042-1.268-.054-3.71-.054s-2.755 0-3.71.054a6.554 6.554 0 0 0-2.184.42a4.6 4.6 0 0 0-2.633 2.632a6.585 6.585 0 0 0-.419 2.186c-.043.962-.056 1.267-.056 3.71c0 2.442 0 2.753.056 3.71c.015.748.156 1.486.419 2.187a4.61 4.61 0 0 0 2.634 2.632a6.584 6.584 0 0 0 2.185.45c.963.042 1.268.055 3.71.055s2.755 0 3.71-.055a6.615 6.615 0 0 0 2.186-.419a4.613 4.613 0 0 0 2.633-2.633c.263-.7.404-1.438.419-2.186c.043-.962.056-1.267.056-3.71s0-2.753-.056-3.71a6.581 6.581 0 0 0-.421-2.217zm-1.218 9.532a5.043 5.043 0 0 1-.311 1.688a2.987 2.987 0 0 1-1.712 1.711a4.985 4.985 0 0 1-1.67.311c-.95.044-1.218.055-3.654.055c-2.438 0-2.687 0-3.655-.055a4.96 4.96 0 0 1-1.669-.311a2.985 2.985 0 0 1-1.719-1.711a5.08 5.08 0 0 1-.311-1.669c-.043-.95-.053-1.218-.053-3.654c0-2.437 0-2.686.053-3.655a5.038 5.038 0 0 1 .311-1.687c.305-.789.93-1.41 1.719-1.712a5.01 5.01 0 0 1 1.669-.311c.951-.043 1.218-.055 3.655-.055s2.687 0 3.654.055a4.96 4.96 0 0 1 1.67.311a2.991 2.991 0 0 1 1.712 1.712a5.08 5.08 0 0 1 .311 1.669c.043.951.054 1.218.054 3.655c0 2.436 0 2.698-.043 3.654h-.011z" /></svg>
                  </a>
                </li>
              ) : null}
              {social.tiktok ? (
                <li>
                  <a
                    className={styles.tiktokIcon}
                    href={social.tiktok}
                    rel="noopener noreferrer"
                    target="_blank"
                    aria-label="La Salle Handball on TikTok (opens in a new tab)"
                    style={{ display: 'block', width: '25px', height: '25px' }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" role="img" width="1em" height="1em" preserveAspectRatio="xMidYMid meet" viewBox="0 0 24 24"><path fill="white" d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74a2.89 2.89 0 0 1 2.31-4.64a2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" /></svg>
                  </a>
                </li>
              ) : null}
            </ul>
          </div>

          {links.length > 0 ? (
            <div className={`${styles.fc30} ${styles.fcFlex} ${styles.fcWs}`}>
              <div className={styles.footerTitle}>Explore</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {links.map((l) => (
                  <li key={l.href} className="fInfo">
                    <Link
                      href={l.href}
                      {...(l.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className={`${styles.fc30} ${styles.fcFlex} ${styles.fcRight} ${styles.fcWs}`}>
            <div className={styles.footerTitle}>Contact Us</div>
            {d.contact.email ? (
              <div className="fInfo"><a href={`mailto:${d.contact.email}`}>{d.contact.email}</a></div>
            ) : null}
            {phoneHref && d.contact.phone ? (
              <div className="fInfo"><a href={phoneHref}>{d.contact.phone}</a></div>
            ) : null}
            {homeVenue ? <div className="fInfo">Home games: {homeVenue}</div> : null}
          </div>
        </div>
      </div>

      <div className={`${styles.subFooter} parent`}>
        <div className={`${styles.sfContent}`}>{d.copyright}</div>
      </div>
    </footer>
  )
}

export default Footer
