import Link from 'next/link'

import type { Project } from '../payload-types'
import { MediaImage } from './MediaImage'
import styles from './PortfolioGrid.module.css'

type Props = {
  heading?: string | null
  projects: Project[]
}

export function PortfolioGrid({ heading, projects }: Props) {
  if (projects.length === 0) return null

  return (
    <section className={styles.section} id="portfolio">
      {heading ? <h2 className={styles.heading}>{heading}</h2> : null}

      <div className={styles.grid}>
        {projects.map((project) => (
          <Link key={project.id} href={`/projects/${project.slug}`} className={styles.tile}>
            <span className={styles.frame}>
              <MediaImage
                media={project.cover}
                fill
                className={styles.image}
                sizes="(max-width: 700px) 100vw, (max-width: 1200px) 50vw, 33vw"
                alt={`${project.title} — portada`}
              />
            </span>
            <span className={styles.label}>{project.title}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
