import { describe, expect, it } from 'vitest'

import { slugify } from './slugify'

describe('slugify', () => {
  it('convierte el ampersand en «and» para que el slug no lleve %26', () => {
    // El sitio original sirve /projects/Streets-%26-Social, que es lo que se evita.
    expect(slugify('Streets & Social')).toBe('streets-and-social')
  })

  it('quita acentos', () => {
    expect(slugify('Política Nacional')).toBe('politica-nacional')
  })

  it('colapsa separadores y recorta los extremos', () => {
    expect(slugify('  Hola   ---  Mundo  ')).toBe('hola-mundo')
  })

  it('devuelve cadena vacía si no queda nada utilizable', () => {
    expect(slugify('!!!')).toBe('')
  })
})
