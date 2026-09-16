import { expect, test } from '@playwright/test'

test.describe('Sitio público', () => {
  test('la portada muestra la marca y el portafolio', async ({ page }) => {
    await page.goto('http://localhost:3000')

    await expect(page.getByRole('link', { name: /Mike González/ }).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Portfolio' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Proyectos' })).toBeVisible()
  })

  test('un proyecto lista sus fotos con pie', async ({ page }) => {
    await page.goto('http://localhost:3000/projects/concerts')

    await expect(page.getByRole('heading', { name: 'Concerts', level: 1 })).toBeVisible()
    await expect(page.locator('figure').first()).toBeVisible()
    expect(await page.locator('figcaption').count()).toBeGreaterThan(0)
  })

  test('al pulsar una foto se abre la vista ampliada', async ({ page }) => {
    await page.goto('http://localhost:3000/projects/concerts')

    await page.locator('button[aria-label^="Ampliar"]').first().click()
    await expect(page.getByRole('dialog')).toBeVisible()

    await page.getByRole('button', { name: 'Cerrar' }).click()
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  test('el paginado enlaza al proyecto siguiente', async ({ page }) => {
    await page.goto('http://localhost:3000/projects/concerts')

    await page.getByRole('link', { name: 'Next' }).first().click()
    await expect(page).toHaveURL(/\/projects\/edm/)
  })

  test('about muestra la biografía y el formulario', async ({ page }) => {
    await page.goto('http://localhost:3000/about-contact')

    await expect(page.getByRole('heading', { name: 'About Me' })).toBeVisible()
    await expect(page.getByPlaceholder('Full Name')).toBeVisible()
    await expect(page.getByPlaceholder('Say Hi!')).toBeVisible()
  })
})
