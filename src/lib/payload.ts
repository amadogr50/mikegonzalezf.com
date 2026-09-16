import { getPayload } from 'payload'
import { cache } from 'react'

import config from '../payload.config'
import type { AboutPage, HomePage, Project, SiteSetting } from '../payload-types'

/** `cache` deduplica por render: un mismo dato pedido por varios componentes va una vez a la BD. */
const client = cache(async () => getPayload({ config }))

export const getSiteSettings = cache(async (): Promise<SiteSetting> => {
  const payload = await client()
  return payload.findGlobal({ slug: 'site-settings', depth: 1 })
})

export const getHomePage = cache(async (): Promise<HomePage> => {
  const payload = await client()
  return payload.findGlobal({ slug: 'home-page', depth: 2 })
})

export const getAboutPage = cache(async (): Promise<AboutPage> => {
  const payload = await client()
  return payload.findGlobal({ slug: 'about-page', depth: 1 })
})

/** Los proyectos ordenados alimentan el menú, el paginado y generateStaticParams. */
export const getProjects = cache(async (): Promise<Project[]> => {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'projects',
    sort: 'order',
    limit: 100,
    depth: 1,
    pagination: false,
  })
  return docs
})

/** depth 2 para traer la foto y su archivo en una sola consulta. */
export const getProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  const payload = await client()
  const { docs } = await payload.find({
    collection: 'projects',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    pagination: false,
  })
  return docs[0] ?? null
})
