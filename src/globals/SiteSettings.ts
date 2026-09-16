import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Ajustes del sitio',
  access: {
    read: () => true,
  },
  admin: {
    description: 'Cabecera, redes y pie: lo que se repite en todas las páginas.',
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'siteTitle', type: 'text', required: true, label: 'Nombre', admin: { width: '50%' } },
        { name: 'tagline', type: 'text', label: 'Descriptor', admin: { width: '50%' } },
      ],
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      label: 'Logotipo',
    },
    {
      name: 'social',
      type: 'array',
      label: 'Redes sociales',
      labels: { singular: 'red', plural: 'redes' },
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          label: 'Plataforma',
          options: [
            { label: 'Instagram', value: 'instagram' },
            { label: 'TikTok', value: 'tiktok' },
            { label: 'X / Twitter', value: 'twitter' },
            { label: 'Facebook', value: 'facebook' },
            { label: 'Correo', value: 'email' },
          ],
        },
        { name: 'url', type: 'text', required: true, label: 'URL' },
      ],
    },
    {
      name: 'copyright',
      type: 'text',
      label: 'Aviso de copyright',
      admin: { description: 'Ej. «© 2025 by Mike González».' },
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO por defecto',
      fields: [
        { name: 'title', type: 'text', label: 'Título' },
        { name: 'description', type: 'textarea', label: 'Descripción' },
      ],
    },
  ],
}
