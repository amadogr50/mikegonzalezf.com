'use client'

import { useRowLabel } from '@payloadcms/ui'

type PhotoRow = { photo?: { title?: string; caption?: string } | number | null }

/** Sin esto cada fila de la galería se muestra como «Foto 01» y reordenar es a ciegas. */
export function PhotoRowLabel() {
  const { data, rowNumber } = useRowLabel<PhotoRow>()
  const photo = typeof data?.photo === 'object' ? data.photo : null
  const position = String((rowNumber ?? 0) + 1).padStart(2, '0')

  if (!photo?.title) return <span>{position}. Foto sin asignar</span>

  return (
    <span>
      {position}. {photo.title}
      {photo.caption ? ` — ${photo.caption.split('\n')[0]}` : ''}
    </span>
  )
}
