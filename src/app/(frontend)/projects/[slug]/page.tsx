import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PhotoGrid } from '../../../../components/PhotoGrid'
import type { LightboxItem } from '../../../../components/Lightbox'
import { ProjectNav } from '../../../../components/ProjectNav'
import { ProjectPager } from '../../../../components/ProjectPager'
import { getProjectBySlug, getProjects } from '../../../../lib/payload'
import type { Media, Photo, Project } from '../../../../payload-types'

type Params = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const projects = await getProjects()
  return projects.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) return {}

  return {
    title: project.seo?.title || project.title,
    description: project.seo?.description || project.subtitle || undefined,
  }
}

/** Aplana la galería a lo que necesitan la parrilla y el lightbox. */
function toItems(project: Project): LightboxItem[] {
  return (project.photos ?? []).flatMap((row) => {
    const photo = row.photo as Photo | number
    if (typeof photo !== 'object' || photo === null) return []

    const image = photo.image as Media | number
    if (typeof image !== 'object' || image === null || !image.url) return []

    return [
      {
        url: image.url,
        alt: image.alt || photo.title,
        title: photo.title,
        caption: photo.caption,
        width: image.width,
        height: image.height,
      },
    ]
  })
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params
  const [project, projects] = await Promise.all([getProjectBySlug(slug), getProjects()])
  if (!project) notFound()

  // El paginado da la vuelta, igual que en el sitio original.
  const i = projects.findIndex((p) => p.slug === slug)
  const previous = projects[(i - 1 + projects.length) % projects.length]
  const next = projects[(i + 1) % projects.length]

  return (
    <>
      <ProjectPager project={project} previous={previous} next={next} />
      <PhotoGrid photos={toItems(project)} />
      <ProjectNav currentSlug={slug} />
      <ProjectPager project={project} previous={previous} next={next} showTitle={false} />
    </>
  )
}
