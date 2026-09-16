import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'

let payload: Payload

describe('Contenido del portafolio', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  it('expone los proyectos ordenados', async () => {
    const { docs } = await payload.find({ collection: 'projects', sort: 'order', pagination: false })

    expect(docs.length).toBeGreaterThan(0)
    const orders = docs.map((d) => d.order)
    expect([...orders].sort((a, b) => a - b)).toEqual(orders)
  })

  it('da a cada proyecto un slug único', async () => {
    const { docs } = await payload.find({ collection: 'projects', pagination: false })
    const slugs = docs.map((d) => d.slug)

    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('deja reutilizar una misma foto en varios proyectos', async () => {
    // Es lo que hace «General» en el sitio original, y la razón de que la galería
    // sea un array en el proyecto y no un campo en la foto.
    const { docs } = await payload.find({
      collection: 'photos',
      depth: 0,
      limit: 500,
      pagination: false,
    })

    const projects = await payload.find({ collection: 'projects', depth: 0, pagination: false })
    const uses = new Map<number, number>()
    for (const project of projects.docs) {
      for (const row of project.photos ?? []) {
        const id = typeof row.photo === 'number' ? row.photo : row.photo?.id
        if (typeof id === 'number') uses.set(id, (uses.get(id) ?? 0) + 1)
      }
    }

    expect(docs.length).toBeGreaterThan(0)
    expect([...uses.values()].some((n) => n > 1)).toBe(true)
  })

  it('resuelve la relación inversa foto → proyectos', async () => {
    const { docs } = await payload.find({ collection: 'photos', depth: 1, limit: 1, pagination: false })
    const photo = docs[0]

    expect(photo).toBeDefined()
    expect(photo?.projects?.docs).toBeDefined()
  })

  it('exige texto alternativo en cada archivo', async () => {
    const { docs } = await payload.find({ collection: 'media', limit: 200, pagination: false })

    expect(docs.length).toBeGreaterThan(0)
    expect(docs.every((m) => typeof m.alt === 'string' && m.alt.length > 0)).toBe(true)
  })
})
