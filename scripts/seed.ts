/**
 * Siembra el contenido extraído por scripts/scrape-reference.ts en Payload.
 *
 * Es idempotente: vuelve a correrlo y reutiliza lo que ya existe en vez de duplicar.
 *
 *   pnpm tsx scripts/seed.ts
 */
import 'dotenv/config'
import fs from 'node:fs/promises'
import path from 'node:path'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const DATA_DIR = path.resolve(import.meta.dirname, 'data')
const IMG_DIR = path.join(DATA_DIR, 'images')

type Reference = {
  home: {
    metaTitle: string
    metaDescription: string
    heroMediaId: string
    logoMediaId: string
    tiles: { src: string; alt: string }[]
  }
  about: {
    heading: string
    subtitle: string
    bio: string[]
    expositions: string[]
    photoMediaIds?: string[]
    photos: { src: string; alt: string }[]
  }
  projects: {
    slug: string
    title: string
    subtitle: string
    items: { mediaId: string; title: string; caption: string }[]
  }[]
}

/** El orden fija el menú y el paginado anterior/siguiente. */
const PROJECT_ORDER = ['concerts', 'edm', 'streets-and-social', 'politics', 'general', 'publications']

const NAV_LABELS: Record<string, string> = { edm: 'EDM' }

const fileFor = (mediaId: string) => path.join(IMG_DIR, mediaId.replace(/[^\w.@~-]/g, '_'))
const mediaIdFrom = (url: string) => url.split('/media/')[1]?.split('/v1/')[0] ?? ''

/** El pie es texto libre; el año sirve para ordenar y se guarda aparte. */
function yearFrom(caption: string): number | undefined {
  const m = caption.match(/\b(19|20)\d{2}\b/)
  if (!m) return undefined
  const y = Number(m[0])
  return y >= 1900 && y <= 2100 ? y : undefined
}

/** El original no traía alt en ninguna foto; se compone uno útil. */
const altFor = (title: string, caption: string) =>
  [title, caption.split('\n')[0]].filter(Boolean).join(' — ') || title

/** Lexical espera su propio árbol; el bio original son párrafos planos. */
function paragraphsToLexical(paragraphs: string[]) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        textFormat: 0,
        children: [
          { type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 },
        ],
      })),
    },
  }
}

async function main() {
  const ref: Reference = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'reference.json'), 'utf8'))
  const payload = await getPayload({ config })

  // ---- Media -------------------------------------------------------------
  const mediaByRef = new Map<string, number>()

  async function ensureMedia(mediaId: string, alt: string): Promise<number | null> {
    if (mediaByRef.has(mediaId)) return mediaByRef.get(mediaId)!

    const filePath = fileFor(mediaId)
    try {
      await fs.access(filePath)
    } catch {
      console.warn(`  ! falta el archivo de ${mediaId}`)
      return null
    }

    // El nombre en disco es el id de Wix: sirve de clave natural para no re-subir.
    const filename = path.basename(filePath)
    const existing = await payload.find({
      collection: 'media',
      where: { filename: { equals: filename } },
      limit: 1,
      pagination: false,
    })
    if (existing.docs[0]) {
      mediaByRef.set(mediaId, existing.docs[0].id)
      return existing.docs[0].id
    }

    const created = await payload.create({
      collection: 'media',
      data: { alt },
      filePath,
    })
    mediaByRef.set(mediaId, created.id)
    return created.id
  }

  // ---- Fotos -------------------------------------------------------------
  // Una foto vive una sola vez aunque aparezca en varios proyectos (General
  // reutiliza 21 de los otros), así que se deduplica por id de media.
  const photoByMediaId = new Map<string, number>()
  const allItems = new Map<string, { title: string; caption: string }>()
  for (const project of ref.projects) {
    for (const item of project.items) {
      if (!allItems.has(item.mediaId)) allItems.set(item.mediaId, item)
    }
  }

  console.log(`Fotos: ${allItems.size} únicas de ${ref.projects.reduce((n, p) => n + p.items.length, 0)} apariciones`)
  let n = 0
  for (const [mediaId, item] of allItems) {
    const alt = altFor(item.title, item.caption)
    const imageId = await ensureMedia(mediaId, alt)
    if (!imageId) continue

    const existing = await payload.find({
      collection: 'photos',
      where: { image: { equals: imageId } },
      limit: 1,
      pagination: false,
    })

    const data = {
      image: imageId,
      title: item.title,
      caption: item.caption || undefined,
      year: yearFrom(item.caption),
    }

    const doc = existing.docs[0]
      ? await payload.update({ collection: 'photos', id: existing.docs[0].id, data })
      : await payload.create({ collection: 'photos', data })

    photoByMediaId.set(mediaId, doc.id)
    if (++n % 25 === 0) console.log(`  ${n}/${allItems.size}`)
  }

  // ---- Proyectos ---------------------------------------------------------
  const projectIdBySlug = new Map<string, number>()
  for (const project of ref.projects) {
    const order = PROJECT_ORDER.indexOf(project.slug)
    const photos = project.items
      .map((i) => photoByMediaId.get(i.mediaId))
      .filter((id): id is number => typeof id === 'number')
      .map((photo) => ({ photo }))

    const coverMediaId = project.items[0]?.mediaId
    const cover = coverMediaId ? (mediaByRef.get(coverMediaId) ?? null) : null

    const data = {
      title: project.title,
      navLabel: NAV_LABELS[project.slug],
      subtitle: project.subtitle || undefined,
      slug: project.slug,
      order: order < 0 ? 99 : order,
      cover,
      photos,
      seo: {
        // Sin el nombre del sitio: la plantilla de metadata del layout ya lo añade.
        title: project.title,
        description: project.subtitle || undefined,
      },
    }

    const existing = await payload.find({
      collection: 'projects',
      where: { slug: { equals: project.slug } },
      limit: 1,
      pagination: false,
    })

    const doc = existing.docs[0]
      ? await payload.update({ collection: 'projects', id: existing.docs[0].id, data })
      : await payload.create({ collection: 'projects', data })

    projectIdBySlug.set(project.slug, doc.id)
    console.log(`· ${project.slug}: ${photos.length} fotos`)
  }

  // ---- Globals -----------------------------------------------------------
  const logoId = await ensureMedia(ref.home.logoMediaId, 'Mike González')

  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      siteTitle: 'Mike González',
      tagline: 'Concert Photographer',
      logo: logoId,
      social: [
        { platform: 'instagram', url: 'https://instagram.com/mikegonzalezf' },
        { platform: 'tiktok', url: 'https://tiktok.com/@mikegonzalezf' },
        { platform: 'twitter', url: 'https://twitter.com/elmikegonzalezf' },
      ],
      copyright: '© 2025 by Mike González',
      seo: { title: ref.home.metaTitle, description: ref.home.metaDescription },
    },
  })

  // El hero del original rota entre varias fotos; se siembran las observadas.
  const heroIds = (
    await Promise.all(
      ['8127f2_06e9b04e35cd4cdaa0044f60b8954bd1~mv2.jpg', ref.home.heroMediaId]
        .filter((v, i, a) => v && a.indexOf(v) === i)
        .map((id) => ensureMedia(id, 'Mike González — fotografía de concierto')),
    )
  ).filter((id): id is number => typeof id === 'number')

  const tileMediaIds = ref.home.tiles.map((t) => mediaIdFrom(t.src)).filter(Boolean)
  for (const [i, slug] of ['concerts', 'edm', 'streets-and-social'].entries()) {
    const id = projectIdBySlug.get(slug)
    const tile = tileMediaIds[i]
    if (!id || !tile) continue
    const cover = await ensureMedia(tile, `${slug} — portada`)
    if (cover) await payload.update({ collection: 'projects', id, data: { cover } })
  }

  await payload.updateGlobal({
    slug: 'home-page',
    data: {
      slides: heroIds.map((image) => ({ image })),
      slideIntervalMs: 5000,
      portfolioHeading: 'Portfolio',
      featured: ['concerts', 'edm', 'streets-and-social']
        .map((s) => projectIdBySlug.get(s))
        .filter((id): id is number => typeof id === 'number')
        .map((project) => ({ project })),
    },
  })

  const portraitIds = (
    await Promise.all(
      (ref.about.photoMediaIds ?? ref.about.photos.map((p) => mediaIdFrom(p.src)))
        .filter(Boolean)
        .slice(0, 2)
        .map((id) => ensureMedia(id, 'Mike González')),
    )
  ).filter((id): id is number => typeof id === 'number')

  await payload.updateGlobal({
    slug: 'about-page',
    data: {
      heading: ref.about.heading,
      subtitle: ref.about.subtitle,
      bio: paragraphsToLexical(ref.about.bio),
      portraits: portraitIds.map((image) => ({ image })),
      expositionsHeading: 'Expositions',
      expositions: ref.about.expositions.map((line) => {
        const [, year = '', title = line] = line.match(/^(\d{4})\s*(.*)$/) ?? []
        return { year, title }
      }),
      contact: {
        heading: 'Contact',
        location: 'Guadalajara, México',
        email: 'mike123700@gmail.com',
        submitLabel: 'Get in touch! ✌🏻',
      },
    },
  })

  console.log('\nSiembra completa.')
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
