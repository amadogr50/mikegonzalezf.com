# mikegonzalezf.com

Portafolio del fotógrafo Mike González, construido con **Next.js + TypeScript + Payload CMS 3**.

Payload 3 vive dentro de la misma app de Next: el panel de administración se sirve en
`/admin` desde `src/app/(payload)/` y el sitio público en `src/app/(frontend)/`.

## Stack

| Pieza          | Elección                                                  |
| -------------- | --------------------------------------------------------- |
| Framework      | Next.js 16 (App Router) + React 19                        |
| CMS            | Payload 3.89                                              |
| Base de datos  | PostgreSQL vía `@payloadcms/db-postgres` (Drizzle)        |
| Editor de texto| Lexical                                                   |
| Imágenes       | `sharp` + `@payloadcms/storage-s3` (S3 / Cloudflare R2)   |
| Tests          | Vitest (integración) + Playwright (e2e)                   |

## Requisitos

- **Node 24.20.0** vía [fnm](https://github.com/Schniz/fnm) — fijado en `.node-version`
- **pnpm** como gestor de paquetes, instalado con corepack sobre el Node de fnm
- PostgreSQL 17 en local, o `docker compose up -d postgres`

```bash
fnm use                              # toma la versión de .node-version
corepack enable pnpm                 # solo la primera vez
```

## Puesta en marcha

```bash
pnpm install
cp .env.example .env     # y rellena los valores
pnpm dev
```

- Sitio: http://localhost:3000
- Admin: http://localhost:3000/admin (la primera visita te pide crear el usuario admin)

Payload crea y migra el esquema de Postgres automáticamente en desarrollo (push mode),
así que no hace falta correr migraciones a mano mientras iteras el modelo de contenido.

## Variables de entorno

| Variable               | Para qué sirve                                                        |
| ---------------------- | --------------------------------------------------------------------- |
| `DATABASE_URI`         | Cadena de conexión a Postgres                                         |
| `PAYLOAD_SECRET`       | Firma tokens y cookies. Genera uno con `openssl rand -hex 32`          |
| `S3_BUCKET`            | Bucket de imágenes                                                     |
| `S3_ACCESS_KEY_ID`     | Credencial de acceso                                                   |
| `S3_SECRET_ACCESS_KEY` | Credencial secreta                                                     |
| `S3_REGION`            | Región (`auto` en Cloudflare R2)                                       |
| `S3_ENDPOINT`          | Solo para R2 o compatibles con S3; en AWS se deja vacío                |

Si `S3_BUCKET`, `S3_ACCESS_KEY_ID` o `S3_SECRET_ACCESS_KEY` están vacías, el plugin de S3
queda desactivado y las subidas van al disco local — así se puede desarrollar sin credenciales.

## Scripts

| Comando                      | Qué hace                                             |
| ---------------------------- | ---------------------------------------------------- |
| `pnpm dev`                   | Servidor de desarrollo                                |
| `pnpm dev:remote`            | Igual, escuchando en `0.0.0.0` (acceso desde el móvil)|
| `pnpm devsafe`               | Igual que `dev`, borrando `.next` primero             |
| `pnpm build`                 | Build de producción                                   |
| `pnpm start`                 | Sirve el build                                        |
| `pnpm typecheck`             | `tsc --noEmit`                                        |
| `pnpm generate:types`        | Regenera `src/payload-types.ts` desde las colecciones |
| `pnpm generate:importmap`    | Regenera el import map del admin                      |
| `pnpm lint`                  | ESLint                                                |
| `pnpm test:int`              | Tests de integración (Vitest)                         |
| `pnpm test:e2e`              | Tests end-to-end (Playwright)                         |

Tras cambiar una colección, corre `pnpm generate:types` para que TypeScript
conozca las formas nuevas.

Si añades un paquete con scripts de instalación, pnpm los bloquea hasta que los
apruebes: `pnpm approve-builds <paquete>`. Los aprobados viven en `pnpm-workspace.yaml`.

## Acceso desde el móvil

El dev server se publica en el tailnet por HTTPS con Tailscale Serve:

```bash
pnpm dev:remote            # escucha en 0.0.0.0:3000
tailscale serve --bg 3000  # https://macbook-howdy.tail1cd3ab.ts.net
```

Los hosts desde los que se accede tienen que estar en `allowedDevOrigins`
(`next.config.ts`), o Next rechaza las peticiones de desarrollo.

Para dejar de publicarlo: `tailscale serve --https=443 off`.

## Modelo de contenido

El sitio original es un Wix donde cada galería es una página suelta. Aquí el
contenido está normalizado:

| Colección              | Para qué                                                              |
| ---------------------- | --------------------------------------------------------------------- |
| `projects`             | Cada galería: título, subtítulo, portada, orden y su lista de fotos    |
| `photos`               | Cada foto catalogada una sola vez: imagen, título, pie y año           |
| `media`                | Los archivos, con `alt` obligatorio y tamaños derivados                |
| `contact-submissions`  | Lo que llega por el formulario                                         |

| Global           | Para qué                                                       |
| ---------------- | -------------------------------------------------------------- |
| `site-settings`  | Nombre, descriptor, logo, redes, copyright y SEO por defecto    |
| `home-page`      | Slides del hero, título de sección y proyectos destacados       |
| `about-page`     | Biografía, retratos, exposiciones y datos de contacto           |

**Una foto puede estar en varios proyectos.** En el sitio original «General» es
una selección que repite 23 fotos de las otras galerías, así que la relación no
puede ser un campo en la foto: la galería es un array ordenado dentro de cada
proyecto, y `photos.projects` es un campo `join` de sólo lectura que muestra la
relación inversa. Cada proyecto manda sobre su propio orden.

## Contenido desde el sitio de referencia

Dos scripts, ninguno necesario para el día a día:

```bash
pnpm scrape   # extrae el Wix original a scripts/data/ (necesita Playwright)
pnpm seed     # vuelca ese JSON en Payload; es idempotente
```

El scrape hace falta porque la galería de Wix se monta en cliente: el HTML crudo
no trae una sola foto. Las imágenes descargadas (~880 MB de originales) no se
versionan; `scripts/data/reference.json` sí, porque es la fuente de la siembra.

## Estructura

```
src/
  actions/           server actions (formulario de contacto)
  app/
    (frontend)/      sitio público
    (payload)/       panel de admin y rutas API de Payload
  collections/       projects, photos, media, contact-submissions, users
  components/        componentes de React + CSS Modules
  globals/           site-settings, home-page, about-page
  lib/               acceso a datos cacheado y utilidades
  payload.config.ts  configuración: DB, plugins, colecciones
  payload-types.ts   tipos generados — no editar a mano
scripts/             scrape + seed
```
