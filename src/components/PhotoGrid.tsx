'use client'

import NextImage from 'next/image'
import { useState } from 'react'

import { Lightbox, type LightboxItem } from './Lightbox'
import styles from './PhotoGrid.module.css'

type Props = { photos: LightboxItem[] }

export function PhotoGrid({ photos }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  if (photos.length === 0) return null

  return (
    <>
      <ul className={styles.grid}>
        {photos.map((photo, i) => (
          <li key={`${photo.url}-${i}`} className={styles.item}>
            <figure className={styles.figure}>
              <button
                type="button"
                className={styles.button}
                onClick={() => setOpenIndex(i)}
                aria-label={`Ampliar: ${photo.title}`}
              >
                <NextImage
                  className={styles.image}
                  src={photo.url}
                  alt={photo.alt}
                  width={photo.width ?? 1200}
                  height={photo.height ?? 800}
                  sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                  loading={i < 6 ? 'eager' : 'lazy'}
                />
              </button>

              <figcaption className={styles.caption}>
                <span className={styles.title}>{photo.title}</span>
                {photo.caption ? <span className={styles.meta}>{photo.caption}</span> : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <Lightbox
        items={photos}
        index={openIndex}
        onClose={() => setOpenIndex(null)}
        onNavigate={setOpenIndex}
      />
    </>
  )
}
