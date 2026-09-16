import type { Metadata } from 'next'
import { Raleway } from 'next/font/google'
import React from 'react'

import { SiteFooter } from '../../components/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader'
import { getSiteSettings } from '../../lib/payload'
import './styles.css'

// El sitio de referencia usa Raleway; self-hosted por next/font evita el salto de fuente.
const raleway = Raleway({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-raleway',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()

  return {
    title: {
      default: settings.seo?.title || settings.siteTitle,
      template: `%s | ${settings.siteTitle}`,
    },
    description: settings.seo?.description ?? undefined,
    openGraph: {
      title: settings.seo?.title || settings.siteTitle,
      description: settings.seo?.description ?? undefined,
      type: 'website',
    },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={raleway.variable}>
      <body>
        <a className="skipLink" href="#main">
          Ir al contenido principal
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
