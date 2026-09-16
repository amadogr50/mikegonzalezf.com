import Link from 'next/link'

import { getProjects } from '../lib/payload'
import styles from './ProjectNav.module.css'

/** La fila de categorías que el original repite en todas las páginas. */
export async function ProjectNav({ currentSlug }: { currentSlug?: string }) {
  const projects = await getProjects()

  return (
    <nav className={styles.nav} aria-label="Proyectos">
      {projects.map((project) => (
        <Link
          key={project.id}
          href={`/projects/${project.slug}`}
          className={`${styles.link} ${project.slug === currentSlug ? styles.current : ''}`}
          aria-current={project.slug === currentSlug ? 'page' : undefined}
        >
          {project.navLabel || project.title}
        </Link>
      ))}
    </nav>
  )
}
