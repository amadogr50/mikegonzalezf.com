'use server'

import { getPayload } from 'payload'

import config from '../payload.config'

export type ContactState = { status: 'idle' | 'ok' | 'error'; message?: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Server action en vez de una ruta API: el formulario funciona sin JS y no hace
 * falta exponer un endpoint público de escritura.
 */
export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const name = String(formData.get('name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const message = String(formData.get('message') ?? '').trim()

  // Campo trampa: invisible para personas, irresistible para bots.
  if (String(formData.get('website') ?? '').length > 0) {
    return { status: 'ok', message: '¡Gracias! Te responderé pronto.' }
  }

  if (!name || !message) {
    return { status: 'error', message: 'Falta tu nombre o el mensaje.' }
  }
  if (!EMAIL.test(email)) {
    return { status: 'error', message: 'Revisa el correo.' }
  }

  try {
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'contact-submissions',
      data: { name, email, phone: phone || undefined, message },
    })
    return { status: 'ok', message: '¡Gracias! Te responderé pronto.' }
  } catch {
    return { status: 'error', message: 'No se pudo enviar. Inténtalo de nuevo.' }
  }
}
