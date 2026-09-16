import { getSiteSettings } from '../lib/payload'
import styles from './SiteFooter.module.css'

export async function SiteFooter() {
  const settings = await getSiteSettings()
  if (!settings.copyright) return null

  return (
    <footer className={styles.footer}>
      <p className={styles.copyright}>{settings.copyright}</p>
    </footer>
  )
}
