/**
 * Extrae el contenido del sitio Wix de referencia (mikegonzalezf.com) a un JSON y
 * descarga las imágenes originales, para poder sembrarlo en Payload.
 *
 * La galería de Wix se monta en cliente con lazy-load, así que hace falta un
 * navegador real y hacer scroll; el HTML crudo no trae ni una foto.
 *
 *   pnpm tsx scripts/scrape-reference.ts
 */
import { chromium, type Page } from '@playwright/test'
import sharp from 'sharp'
import fs from 'node:fs/promises'
import path from 'node:path'

const BASE = 'https://www.mikegonzalezf.com'
const OUT_DIR = path.resolve(import.meta.dirname, 'data')
const IMG_DIR = path.join(OUT_DIR, 'images')

const PROJECTS = [
  { slug: 'concerts', path: '/projects/Concerts' },
  { slug: 'edm', path: '/projects/EDM' },
  { slug: 'streets-and-social', path: '/projects/Streets-%26-Social' },
  { slug: 'politics', path: '/projects/politics' },
  { slug: 'general', path: '/projects/general' },
  { slug: 'publications', path: '/projects/publications' },
]

type Item = { mediaId: string; title: string; caption: string }
type Project = {
  slug: string
  title: string
  subtitle: string
  metaTitle: string
  items: Item[]
}

/** Wix sirve derivados bajo /v1/…; el id desnudo devuelve el original. */
const mediaIdFrom = (url: string) => url.split('/media/')[1]?.split('/v1/')[0] ?? ''
const originalUrl = (mediaId: string) => `https://static.wixstatic.com/media/${mediaId}`

async function extractGallery(page: Page) {
  // El lazy-load sólo dispara al entrar en viewport: hay que recorrer la página entera.
  await page.evaluate(async () => {
    const step = 900
    for (let y = 0; y < document.body.scrollHeight + step * 4; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 400))
    }
    window.scrollTo(0, 0)
    await new Promise((r) => setTimeout(r, 900))
  })

  return page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')].filter((i) => i.naturalWidth > 250)
    return imgs.map((i) => {
      // El pie vive en un ancestro; se sube hasta encontrar uno con texto.
      let node: HTMLElement | null = i.closest('li,div[data-hook],figure') ?? i.parentElement
      for (let k = 0; k < 4 && node && node.innerText.trim().length === 0; k++) {
        node = node.parentElement
      }
      const lines = (node?.innerText ?? '').trim().split('\n').map((l) => l.trim()).filter(Boolean)
      return {
        src: i.currentSrc || i.src,
        title: lines[0] ?? '',
        caption: lines.slice(1).join('\n'),
      }
    })
  })
}

/**
 * Algún original de Wix viene mal codificado y libvips lo rechaza («Invalid SOS
 * parameters»). El pipeline de transformación de Wix lo re-codifica, así que sirve
 * de plan B.
 */
async function download(mediaId: string, url: string): Promise<Buffer | null> {
  const attempts = [url, `${url}/v1/fit/w_2400,h_2400,q_90/${mediaId}`]
  for (const [i, attempt] of attempts.entries()) {
    const res = await fetch(attempt)
    if (!res.ok) continue
    const buf = Buffer.from(await res.arrayBuffer())
    try {
      await sharp(buf).resize(32).toBuffer()
      return buf
    } catch {
      if (i === attempts.length - 1) console.warn(`  ! ${mediaId}: ilegible tras ${attempts.length} intentos`)
    }
  }
  return null
}

async function main() {
  await fs.mkdir(IMG_DIR, { recursive: true })
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } } as never)

  const projects: Project[] = []

  for (const p of PROJECTS) {
    process.stdout.write(`· ${p.slug} … `)
    await page.goto(BASE + p.path, { waitUntil: 'domcontentloaded', timeout: 90_000 })
    await page.waitForTimeout(2500)

    const raw = await extractGallery(page)
    const header = await page.evaluate(() => {
      const txt = document.body.innerText.split('About & Contact')[1] ?? ''
      return txt.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 4)
    })
    const metaTitle = await page.title()

    // header = [Previous, <título>, Next, <subtítulo>]
    const title = header[1] ?? p.slug
    const subtitle = (header[3] ?? '').replace(/​/g, '').trim()

    const seen = new Set<string>()
    const items: Item[] = []
    for (const r of raw) {
      const mediaId = mediaIdFrom(r.src)
      if (!mediaId || seen.has(mediaId) || !r.title) continue
      seen.add(mediaId)
      items.push({ mediaId, title: r.title, caption: r.caption })
    }

    projects.push({ slug: p.slug, title, subtitle, metaTitle, items })
    console.log(`${items.length} fotos`)
  }

  // Home: hero, tiles destacados y metadatos del sitio.
  process.stdout.write('· home … ')
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 90_000 })
  await page.waitForTimeout(3000)
  await page.evaluate(async () => {
    const step = 900
    for (let y = 0; y < document.body.scrollHeight + step * 2; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 350))
    }
    window.scrollTo(0, 0)
    await new Promise((r) => setTimeout(r, 700))
  })

  const home = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')]
    const big = imgs.filter((i) => i.naturalWidth > 900)[0]
    const tiles = imgs.filter((i) => i.naturalWidth > 250 && i !== big).slice(0, 3)
    const logo = imgs.find((i) => /Rostro|logo/i.test(i.alt))
    return {
      metaTitle: document.title,
      metaDescription: document.querySelector<HTMLMetaElement>('meta[name=description]')?.content ?? '',
      heroSrc: big?.currentSrc ?? '',
      heroAlt: big?.alt ?? '',
      logoSrc: logo?.currentSrc ?? '',
      tiles: tiles.map((t) => ({ src: t.currentSrc, alt: t.alt })),
    }
  })
  console.log('ok')

  // About & Contact.
  process.stdout.write('· about … ')
  await page.goto(BASE + '/about-contact', { waitUntil: 'domcontentloaded', timeout: 90_000 })
  await page.waitForTimeout(3000)
  // El parseo se hace en Node: esbuild anota las funciones nombradas con un helper
  // `__name` que no existe dentro del navegador y rompe page.evaluate.
  await page.evaluate(async () => {
    const step = 900
    for (let y = 0; y < document.body.scrollHeight + step * 2; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 350))
    }
    window.scrollTo(0, 0)
    await new Promise((r) => setTimeout(r, 700))
  })

  const aboutRaw = await page.evaluate(() => ({
    metaTitle: document.title,
    text: document.body.innerText,
    photos: [...document.querySelectorAll('img')]
      .filter((i) => i.naturalWidth > 150)
      .map((i) => ({ src: i.currentSrc, alt: i.alt })),
  }))

  const slice = (a: string, b: string) => {
    const i = aboutRaw.text.indexOf(a)
    const j = aboutRaw.text.indexOf(b, i + a.length)
    return i < 0 || j < 0 ? '' : aboutRaw.text.slice(i + a.length, j).trim()
  }
  const lines = (v: string) =>
    v.split('\n').map((l) => l.replace(/\u200b/g, '').trim()).filter(Boolean)

  const about = {
    metaTitle: aboutRaw.metaTitle,
    heading: 'About Me',
    subtitle: 'La persona detrás de la cámara',
    bio: lines(slice('La persona detrás de la cámara', 'Expositions')),
    expositions: lines(slice('Expositions', 'Contact')),
    contact: lines(slice('Contact', 'Get in touch')),
    photos: aboutRaw.photos,
  }
  console.log('ok')

  await browser.close()

  // Descarga de originales, deduplicada entre proyectos.
  const wanted = new Map<string, string>()
  for (const p of projects) for (const it of p.items) wanted.set(it.mediaId, originalUrl(it.mediaId))
  for (const extra of [home.heroSrc, home.logoSrc, ...home.tiles.map((t) => t.src), ...about.photos.map((p) => p.src)]) {
    const id = mediaIdFrom(extra)
    if (id) wanted.set(id, originalUrl(id))
  }

  console.log(`\nDescargando ${wanted.size} imágenes …`)
  let done = 0
  for (const [id, url] of wanted) {
    const file = path.join(IMG_DIR, id.replace(/[^\w.@~-]/g, '_'))
    try {
      await fs.access(file)
    } catch {
      const buf = await download(id, url)
      if (!buf) continue
      await fs.writeFile(file, buf)
    }
    if (++done % 25 === 0) console.log(`  ${done}/${wanted.size}`)
  }

  const payload = {
    scrapedFrom: BASE,
    home: { ...home, heroMediaId: mediaIdFrom(home.heroSrc), logoMediaId: mediaIdFrom(home.logoSrc) },
    about: { ...about, photoMediaIds: about.photos.map((p) => mediaIdFrom(p.src)).filter(Boolean) },
    projects,
  }
  await fs.writeFile(path.join(OUT_DIR, 'reference.json'), JSON.stringify(payload, null, 2))

  const total = projects.reduce((n, p) => n + p.items.length, 0)
  console.log(`\nListo: ${projects.length} proyectos, ${total} entradas, ${wanted.size} imágenes únicas.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
