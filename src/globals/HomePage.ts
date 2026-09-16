import type { GlobalConfig } from 'payload'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Portada',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'slides',
      type: 'array',
      label: 'Hero',
      labels: { singular: 'diapositiva', plural: 'diapositivas' },
      minRows: 1,
      admin: { description: 'Se alternan solas. Con una sola queda una imagen fija.' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true, label: 'Imagen' },
      ],
    },
    {
      name: 'slideIntervalMs',
      type: 'number',
      defaultValue: 5000,
      min: 1000,
      label: 'Intervalo del hero (ms)',
      admin: { position: 'sidebar' },
    },
    {
      name: 'portfolioHeading',
      type: 'text',
      defaultValue: 'Portfolio',
      label: 'Título de la sección',
    },
    {
      name: 'featured',
      type: 'array',
      label: 'Proyectos destacados',
      labels: { singular: 'destacado', plural: 'destacados' },
      maxRows: 6,
      admin: { description: 'Los tiles bajo «Portfolio». Usan la portada de cada proyecto.' },
      fields: [
        { name: 'project', type: 'relationship', relationTo: 'projects', required: true, label: 'Proyecto' },
      ],
    },
  ],
}
