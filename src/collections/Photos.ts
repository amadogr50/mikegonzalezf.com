import type { CollectionConfig } from 'payload'

export const Photos: CollectionConfig = {
  slug: 'photos',
  labels: { singular: 'Foto', plural: 'Fotos' },
  access: {
    read: () => true,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['image', 'title', 'caption', 'updatedAt'],
    description:
      'Cada foto se cataloga una sola vez y puede aparecer en varios proyectos; el orden lo fija cada proyecto.',
    listSearchableFields: ['title', 'caption'],
  },
  fields: [
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: true,
      label: 'Imagen',
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Título',
      admin: { description: 'El sujeto: artista, persona o serie. Ej. «Aurora».' },
    },
    {
      name: 'caption',
      type: 'textarea',
      label: 'Pie',
      admin: {
        description: 'Recinto, evento o fecha. Ej. «@Corona Capital 2025». Admite varias líneas.',
      },
    },
    {
      // Denormalizado a propósito: ordenar por año en Postgres sobre un texto libre
      // («9 de febrero 2021», «@EDC México 2026») no es viable.
      name: 'year',
      type: 'number',
      label: 'Año',
      min: 1900,
      max: 2100,
      index: true,
      admin: { position: 'sidebar', description: 'Para ordenar y filtrar.' },
    },
    {
      name: 'projects',
      type: 'join',
      collection: 'projects',
      on: 'photos.photo',
      label: 'Aparece en',
      admin: {
        position: 'sidebar',
        description: 'Sólo lectura: se edita desde cada proyecto.',
      },
    },
  ],
}
