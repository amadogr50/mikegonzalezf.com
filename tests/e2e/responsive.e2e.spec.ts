import { expect, test, type Page } from '@playwright/test'

/**
 * Guardarraíl de maquetación: comprueba lo que sí se puede medir —que nada se
 * salga del ancho de la pantalla y que se pueda pulsar con el dedo—. El criterio
 * visual sigue siendo humano; esto evita las regresiones tontas.
 */

const VIEWPORTS = [
  { name: 'móvil estrecho', width: 320, height: 568, mobile: true },
  { name: 'móvil', width: 390, height: 844, mobile: true },
  { name: 'móvil apaisado', width: 844, height: 390, mobile: true },
  { name: 'tablet', width: 768, height: 1024, mobile: false },
  { name: 'escritorio', width: 1440, height: 900, mobile: false },
  { name: 'ultrawide', width: 3440, height: 1440, mobile: false },
]

const PAGES = ['/', '/projects/concerts', '/about-contact']

/** Los elementos escondidos a propósito viven fuera de pantalla y no son fallos. */
async function layoutProblems(page: Page, checkTapTargets: boolean) {
  return page.evaluate((checkTaps) => {
    const vw = document.documentElement.clientWidth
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

    const problems: string[] = []

    if (document.documentElement.scrollWidth > vw + 1) {
      problems.push(`scroll horizontal: ${document.documentElement.scrollWidth} > ${vw}`)
    }

    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      if (hidden.has(el)) continue
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      if (r.right > vw + 1 || r.left < -1) {
        problems.push(`fuera de pantalla: ${el.tagName.toLowerCase()} [${Math.round(r.left)}…${Math.round(r.right)}]`)
      }
    }

    if (checkTaps) {
      for (const el of document.querySelectorAll<HTMLElement>('a, button')) {
        if (hidden.has(el)) continue
        const r = el.getBoundingClientRect()
        if (r.width === 0 || r.height === 0) continue
        if (r.height < 44 || r.width < 24) {
          problems.push(
            `área táctil: ${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 16)}" ${Math.round(r.width)}×${Math.round(r.height)}`,
          )
        }
      }
    }

    return [...new Set(problems)]
  }, checkTapTargets)
}

for (const vp of VIEWPORTS) {
  test.describe(`${vp.name} (${vp.width}×${vp.height})`, () => {
    test.use({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
    })

    for (const path of PAGES) {
      test(`${path} se maqueta sin desbordes`, async ({ page }) => {
        await page.goto(`http://localhost:3000${path}`, { waitUntil: 'networkidle' })
        expect(await layoutProblems(page, vp.mobile)).toEqual([])
      })
    }
  })
}
