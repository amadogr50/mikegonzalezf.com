import type { CollectionConfig } from 'payload'

export const ContactSubmissions: CollectionConfig = {
  slug: 'contact-submissions',
  labels: { singular: 'Mensaje', plural: 'Mensajes' },
  access: {
    // Cualquiera puede enviar el formulario; sólo el admin autenticado los lee.
    create: () => true,
    read: ({ req }) => Boolean(req.user),
    update: () => false,
    delete: ({ req }) => Boolean(req.user),
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'phone', 'createdAt'],
    description: 'Mensajes recibidos desde el formulario de contacto.',
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Nombre' },
    { name: 'email', type: 'email', required: true, label: 'Correo' },
    { name: 'phone', type: 'text', label: 'Teléfono' },
    { name: 'message', type: 'textarea', required: true, label: 'Mensaje' },
  ],
}
