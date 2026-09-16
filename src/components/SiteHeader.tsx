import Link from 'next/link'

import { getSiteSettings } from '../lib/payload'
import { MediaImage } from './MediaImage'
import styles from './SiteHeader.module.css'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/#portfolio', label: 'Work' },
  { href: '/about-contact', label: 'About & Contact' },
]

export async function SiteHeader({ current }: { current?: string }) {
  const settings = await getSiteSettings()

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <MediaImage
            media={settings.logo}
            className={styles.logo}
            sizes="72px"
            alt={settings.siteTitle}
            priority
          />
          <span className={styles.names}>
            <span className={styles.siteTitle}>{settings.siteTitle}</span>
            {settings.tagline ? <span className={styles.tagline}>{settings.tagline}</span> : null}
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Principal">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.link} ${current === item.href ? styles.current : ''}`}
              aria-current={current === item.href ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
