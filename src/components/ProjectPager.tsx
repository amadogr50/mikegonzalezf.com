import Link from 'next/link'

import type { Project } from '../payload-types'
import styles from './ProjectPager.module.css'

type Props = {
  project: Project
  previous?: Project
  next?: Project
  /** La cabecera repite el título; al pie sólo hacen falta las flechas. */
  showTitle?: boolean
}

export function ProjectPager({ project, previous, next, showTitle = true }: Props) {
  return (
    <div className={styles.pager}>
      {previous ? (
        <Link href={`/projects/${previous.slug}`} className={`${styles.link} ${styles.prev}`}>
          Previous
        </Link>
      ) : (
        <span className={`${styles.link} ${styles.prev} ${styles.spacer}`} aria-hidden="true">
          Previous
        </span>
      )}

      {showTitle ? <h1 className={styles.title}>{project.title}</h1> : <span />}

      {next ? (
        <Link href={`/projects/${next.slug}`} className={`${styles.link} ${styles.next}`}>
          Next
        </Link>
      ) : (
        <span className={`${styles.link} ${styles.next} ${styles.spacer}`} aria-hidden="true">
          Next
        </span>
      )}

      {showTitle && project.subtitle ? <p className={styles.subtitle}>{project.subtitle}</p> : null}
    </div>
  )
}
