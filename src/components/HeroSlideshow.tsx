'use client'

import { useEffect, useState } from 'react'

import type { Media } from '../payload-types'
import { MediaImage } from './MediaImage'
import styles from './HeroSlideshow.module.css'

type Props = {
  slides: (Media | number)[]
  intervalMs?: number | null
}

/**
 * El hero del sitio de referencia alterna fotos solo. Con una sola imagen no se
 * monta ningún temporizador y queda estático.
 */
export function HeroSlideshow({ slides, intervalMs }: Props) {
  const [index, setIndex] = useState(0)
  const count = slides.length

  useEffect(() => {
    if (count < 2) return

    // Respeta a quien pidió menos movimiento: se queda en la primera foto.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches) return

    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count)
    }, intervalMs ?? 5000)

    return () => window.clearInterval(id)
  }, [count, intervalMs])

  if (count === 0) return null

  return (
    <div className={styles.hero}>
      {slides.map((media, i) => (
        <div
          key={typeof media === 'number' ? media : media.id}
          className={`${styles.slide} ${i === index ? styles.active : ''}`}
          aria-hidden={i === index ? undefined : true}
        >
          <MediaImage
            media={media}
            fill
            className={styles.image}
            sizes="(max-width: 1400px) 100vw, 1400px"
            priority={i === 0}
          />
        </div>
      ))}
    </div>
  )
}
