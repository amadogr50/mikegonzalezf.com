/**
 * Recorre las páginas en varias resoluciones y reporta problemas de maquetación
 * medibles: desbordamiento horizontal, elementos más anchos que la pantalla y
 * áreas táctiles pequeñas.
 *
 *   pnpm tsx scripts/audit-responsive.ts
 */
import { chromium } from '@playwright/test'

const BASE = process.env.AUDIT_BASE ?? 'http://localhost:3000'

const VIEWPORTS = [
  { name: 'iPhone SE', width: 320, height: 568, mobile: true },
  { name: 'iPhone 12 mini', width: 360, height: 780, mobile: true },
  { name: 'iPhone 15', width: 390, height: 844, mobile: true },
  { name: 'iPhone 15 Pro Max', width: 430, height: 932, mobile: true },
  { name: 'iPhone landscape', width: 844, height: 390, mobile: true },
  { name: 'iPad portrait', width: 768, height: 1024, mobile: false },
  { name: 'iPad Pro portrait', width: 1024, height: 1366, mobile: false },
  { name: 'iPad landscape', width: 1180, height: 820, mobile: false },
  { name: 'Laptop', width: 1440, height: 900, mobile: false },
  { name: 'Desktop', width: 1920, height: 1080, mobile: false },
  { name: 'Ultrawide', width: 2560, height: 1080, mobile: false },
  { name: 'Ultrawide 21:9', width: 3440, height: 1440, mobile: false },
]

const PAGES = ['/', '/projects/concerts', '/projects/publications', '/about-contact']

type Issue = { page: string; viewport: string; kind: string; detail: string }

async function main() {
  const browser = await chromium.launch()
  const issues: Issue[] = []

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
      deviceScaleFactor: vp.mobile ? 3 : 1,
    })
    const page = await context.newPage()

    for (const path of PAGES) {
      await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 90_000 })

      const found = await page.evaluate((isMobile) => {
        const out: { kind: string; detail: string }[] = []
        const vw = document.documentElement.clientWidth

        if (document.documentElement.scrollWidth > vw + 1) {
          out.push({
            kind: 'overflow-x',
            detail: `scrollWidth ${document.documentElement.scrollWidth} > viewport ${vw}`,
          })
        }

        // Un elemento escondido a propósito (skip link, etiquetas para lectores de
        // pantalla) vive fuera de pantalla y no es un fallo de maquetación. Se
        // marca en un Set para no declarar funciones dentro de page.evaluate:
        // esbuild las anota con un helper `__name` que no existe en el navegador.
        const hidden = new Set<Element>()
        for (const el of document.querySelectorAll<HTMLElement>('body *')) {
          const cs = getComputedStyle(el)
          if (
            cs.clipPath.startsWith('inset(50%') ||
            (cs.position === 'absolute' && parseFloat(cs.left) < -1000) ||
            el.closest('[aria-hidden="true"]') !== null
          ) {
            hidden.add(el)
          }
        }

        // Culpables del desbordamiento: cualquier elemento que se salga del ancho.
        for (const el of document.querySelectorAll<HTMLElement>('body *')) {
          const r = el.getBoundingClientRect()
          if (r.width === 0 || r.height === 0) continue
          if (hidden.has(el)) continue
          if (r.right > vw + 1 || r.left < -1) {
            const id = el.tagName.toLowerCase() + '.' + (el.className?.toString().split(' ')[0] ?? '')
            out.push({
              kind: 'fuera-de-pantalla',
              detail: `${id} [${Math.round(r.left)}…${Math.round(r.right)}] vw=${vw}`,
            })
          }
        }

        if (isMobile) {
          // WCAG 2.5.8 pide 24px; Apple recomienda 44. Se avisa por debajo de 44.
          for (const el of document.querySelectorAll<HTMLElement>('a, button')) {
            const r = el.getBoundingClientRect()
            if (r.width === 0 || r.height === 0) continue
            if (hidden.has(el)) continue
            if (r.height < 44 || r.width < 24) {
              const cls = (el.className?.toString() ?? '').split(' ')[0].split('__').pop() ?? ''
              out.push({
                kind: 'area-tactil',
                detail: `${el.tagName.toLowerCase()}.${cls} "${(el.textContent ?? '').trim().slice(0, 16)}" ${Math.round(r.width)}×${Math.round(r.height)}`,
              })
            }
          }
        }

        return out
      }, vp.mobile)

      // Se agrupan los repetidos para que el informe sea legible.
      const seen = new Map<string, number>()
      for (const f of found) {
        const key = `${f.kind}|${f.detail}`
        seen.set(key, (seen.get(key) ?? 0) + 1)
      }
      for (const [key, count] of seen) {
        const [kind, detail] = key.split('|')
        issues.push({
          page: path,
          viewport: `${vp.name} ${vp.width}×${vp.height}`,
          kind,
          detail: count > 1 ? `${detail}  (×${count})` : detail,
        })
      }
    }

    await context.close()
  }

  await browser.close()

  if (issues.length === 0) {
    console.log('Sin problemas de maquetación detectados.')
    return
  }

  const byKind = new Map<string, Issue[]>()
  for (const i of issues) {
    if (!byKind.has(i.kind)) byKind.set(i.kind, [])
    byKind.get(i.kind)!.push(i)
  }

  for (const [kind, list] of byKind) {
    console.log(`\n### ${kind}  (${list.length})`)
    for (const i of list.slice(0, 40)) {
      console.log(`  ${i.viewport.padEnd(28)} ${i.page.padEnd(24)} ${i.detail}`)
    }
    if (list.length > 40) console.log(`  … y ${list.length - 40} más`)
  }
  console.log(`\nTotal: ${issues.length}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
