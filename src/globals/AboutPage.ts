import type { GlobalConfig } from 'payload'

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'Sobre mí y contacto',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'heading', type: 'text', required: true, label: 'Título', admin: { width: '50%' } },
        { name: 'subtitle', type: 'text', label: 'Subtítulo', admin: { width: '50%' } },
      ],
    },
    {
      name: 'bio',
      type: 'richText',
      label: 'Biografía',
    },
    {
      name: 'portraits',
      type: 'array',
      label: 'Retratos',
      labels: { singular: 'retrato', plural: 'retratos' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true, label: 'Imagen' },
      ],
    },
    {
      name: 'expositionsHeading',
      type: 'text',
      defaultValue: 'Expositions',
      label: 'Título de exposiciones',
    },
    {
      name: 'expositions',
      type: 'array',
      label: 'Exposiciones',
      labels: { singular: 'exposición', plural: 'exposiciones' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'year', type: 'text', required: true, label: 'Año', admin: { width: '30%' } },
            { name: 'title', type: 'text', required: true, label: 'Nombre', admin: { width: '70%' } },
          ],
        },
      ],
    },
    {
      name: 'contact',
      type: 'group',
      label: 'Contacto',
      fields: [
        { name: 'heading', type: 'text', defaultValue: 'Contact', label: 'Título' },
        { name: 'location', type: 'text', label: 'Ubicación' },
        { name: 'email', type: 'email', label: 'Correo' },
        { name: 'submitLabel', type: 'text', defaultValue: 'Get in touch!', label: 'Texto del botón' },
      ],
    },
    {
      name: 'backdrop',
      type: 'upload',
      relationTo: 'media',
      label: 'Fondo',
      admin: { position: 'sidebar', description: 'Opcional, detrás del contenido.' },
    },
  ],
}
