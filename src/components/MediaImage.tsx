import NextImage from 'next/image'

import type { Media } from '../payload-types'

type Props = {
  media?: Media | number | null
  /** Se pasa a next/image; el default cubre el caso de una sola columna. */
  sizes?: string
  className?: string
  priority?: boolean
  /** Sólo para el hero: evita reservar alto y deja que el contenedor mande. */
  fill?: boolean
  alt?: string
}

/**
 * Envuelve next/image para hablar el lenguaje de Payload: acepta el objeto Media
 * (o una referencia sin poblar, que simplemente no renderiza) y saca de ahí la URL,
 * las dimensiones y el texto alternativo.
 */
export function MediaImage({ media, sizes = '100vw', className, priority, fill, alt }: Props) {
  if (!media || typeof media === 'number' || !media.url) return null

  const text = alt ?? media.alt ?? ''

  if (fill) {
    return (
      <NextImage
        src={media.url}
        alt={text}
        fill
        sizes={sizes}
        className={className}
        priority={priority}
      />
    )
  }

  return (
    <NextImage
      src={media.url}
      alt={text}
      width={media.width ?? 1600}
      height={media.height ?? 1067}
      sizes={sizes}
      className={className}
      priority={priority}
    />
  )
}
