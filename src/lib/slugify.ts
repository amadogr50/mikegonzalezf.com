/** Normaliza un texto a slug de URL: «Streets & Social» → «streets-and-social». */
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // marcas diacríticas que NFD dejó sueltas
    .replace(/&/g, ' and ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
