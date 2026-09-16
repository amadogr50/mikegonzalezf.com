'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'

import { submitContact, type ContactState } from '../actions/submitContact'
import styles from './ContactForm.module.css'

const INITIAL: ContactState = { status: 'idle' }

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className={styles.submit} disabled={pending}>
      {pending ? 'Enviando…' : label}
    </button>
  )
}

export function ContactForm({ submitLabel }: { submitLabel?: string | null }) {
  const [state, action] = useActionState(submitContact, INITIAL)

  return (
    <form className={styles.form} action={action}>
      <label className={styles.field}>
        <span className={styles.label}>Nombre completo</span>
        <input className={styles.input} name="name" placeholder="Full Name" required autoComplete="name" />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Correo</span>
        <input
          className={styles.input}
          name="email"
          type="email"
          placeholder="Email"
          required
          autoComplete="email"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Teléfono</span>
        <input className={styles.input} name="phone" type="tel" placeholder="Phone" autoComplete="tel" />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Mensaje</span>
        <textarea className={styles.textarea} name="message" placeholder="Say Hi!" required />
      </label>

      {/* Trampa para bots: fuera de pantalla y excluida del tabulado. */}
      <input
        className={styles.label}
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <Submit label={submitLabel || 'Get in touch!'} />

      <p
        className={`${styles.status} ${state.status === 'error' ? styles.error : styles.ok}`}
        role="status"
        aria-live="polite"
      >
        {state.message ?? ''}
      </p>
    </form>
  )
}
