import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Archivo', plural: 'Archivos' },
  access: {
    read: () => true,
  },
  admin: {
    useAsTitle: 'alt',
    description: 'Imágenes originales. Payload genera los tamaños derivados al subirlas.',
  },
  upload: {
    mimeTypes: ['image/*'],
    // El punto focal decide qué se conserva al recortar los tiles cuadrados.
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 480, height: 480, position: 'centre' },
      { name: 'square', width: 900, height: 900, position: 'centre' },
      { name: 'card', width: 1200, withoutEnlargement: true },
      { name: 'wide', width: 2000, withoutEnlargement: true },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Texto alternativo',
      admin: {
        description: 'Describe la imagen para lectores de pantalla y buscadores.',
      },
    },
    {
      name: 'credit',
      type: 'text',
      label: 'Crédito',
      admin: { description: 'Opcional. Por defecto, el autor del sitio.' },
    },
  ],
}
