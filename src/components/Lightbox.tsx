'use client'

import { useCallback, useEffect, useRef } from 'react'

import styles from './Lightbox.module.css'

export type LightboxItem = {
  url: string
  alt: string
  title: string
  caption?: string | null
  width?: number | null
  height?: number | null
}

type Props = {
  items: LightboxItem[]
  index: number | null
  onClose: () => void
  onNavigate: (index: number) => void
}

/**
 * Usa <dialog> nativo: el navegador se encarga del foco atrapado, el backdrop y
 * cerrar con Escape, que es justo lo que suele salir mal en un lightbox a mano.
 */
export function Lightbox({ items, index, onClose, onNavigate }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const open = index !== null
  const item = open ? items[index] : undefined

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const go = useCallback(
    (delta: number) => {
      if (index === null || items.length === 0) return
      onNavigate((index + delta + items.length) % items.length)
    },
    [index, items.length, onNavigate],
  )

  useEffect(() => {
    if (!open) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, go])

  return (
    <dialog ref={ref} className={styles.backdrop} onClose={onClose} aria-label="Foto ampliada">
      {item ? (
        <>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Cerrar">
            ×
          </button>
          {items.length > 1 ? (
            <>
              <button type="button" className={styles.prev} onClick={() => go(-1)} aria-label="Anterior">
                ‹
              </button>
              <button type="button" className={styles.next} onClick={() => go(1)} aria-label="Siguiente">
                ›
              </button>
            </>
          ) : null}

          <figure className={styles.figure}>
            {/* next/image no aporta aquí: la fuente ya está dimensionada y se quiere
                el archivo grande tal cual, sin recorte. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.image} src={item.url} alt={item.alt} />
          </figure>

          <figcaption className={styles.caption}>
            <span className={styles.title}>{item.title}</span>
            {item.caption ? <span className={styles.meta}>{item.caption}</span> : null}
          </figcaption>
        </>
      ) : null}
    </dialog>
  )
}
