import type { CollectionConfig } from 'payload'

import { slugify } from '../lib/slugify'

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Proyecto', plural: 'Proyectos' },
  access: {
    read: () => true,
  },
  defaultSort: 'order',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'order', 'updatedAt'],
    description: 'Cada proyecto es una galería. El orden define el menú y el paginado anterior/siguiente.',
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
          label: 'Título',
          admin: { width: '50%' },
        },
        {
          name: 'navLabel',
          type: 'text',
          label: 'Etiqueta en el menú',
          admin: {
            width: '50%',
            description: 'Si se deja vacío se usa el título. Ej. «EDM» para «Electronic Music».',
          },
        },
      ],
    },
    {
      name: 'subtitle',
      type: 'text',
      label: 'Subtítulo',
      admin: { description: 'Línea bajo el título. Ej. «Concert portfolio».' },
    },
    {
      name: 'cover',
      type: 'upload',
      relationTo: 'media',
      label: 'Portada',
      admin: { description: 'Imagen del tile en la portada del sitio.' },
    },
    {
      name: 'photos',
      type: 'array',
      label: 'Fotos',
      labels: { singular: 'foto', plural: 'fotos' },
      admin: {
        description: 'Arrastra para reordenar. Una misma foto puede estar en varios proyectos.',
        initCollapsed: true,
        components: {
          RowLabel: '@/components/admin/PhotoRowLabel#PhotoRowLabel',
        },
      },
      fields: [
        {
          name: 'photo',
          type: 'relationship',
          relationTo: 'photos',
          required: true,
          label: 'Foto',
        },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Slug',
      admin: {
        position: 'sidebar',
        description: 'Segmento de la URL: /projects/<slug>.',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => slugify(typeof value === 'string' && value ? value : (data?.title ?? '')),
        ],
      },
    },
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 0,
      index: true,
      label: 'Orden',
      admin: { position: 'sidebar', description: 'Menor aparece primero.' },
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO',
      admin: { position: 'sidebar' },
      fields: [
        { name: 'title', type: 'text', label: 'Título' },
        { name: 'description', type: 'textarea', label: 'Descripción' },
      ],
    },
  ],
}
