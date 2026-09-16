import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'

import { ContactForm } from '../../../components/ContactForm'
import { MediaImage } from '../../../components/MediaImage'
import { ProjectNav } from '../../../components/ProjectNav'
import { SocialLinks } from '../../../components/SocialLinks'
import { getAboutPage } from '../../../lib/payload'
import styles from './page.module.css'

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAboutPage()
  return {
    title: about.heading,
    description: about.subtitle ?? undefined,
  }
}

export default async function AboutContactPage() {
  const about = await getAboutPage()

  return (
    <>
      <div className={styles.page}>
        <h1 className={styles.heading}>{about.heading}</h1>
        {about.subtitle ? <p className={styles.subtitle}>{about.subtitle}</p> : null}

        <div className={styles.bioLayout}>
          <div className={styles.portraits}>
            {(about.portraits ?? []).map((row, i) => (
              <MediaImage
                key={row.id ?? i}
                media={row.image}
                className={styles.portrait}
                sizes="(max-width: 860px) 100vw, 40vw"
              />
            ))}
          </div>

          <div className={styles.bio}>
            {about.bio ? <RichText data={about.bio} /> : null}
          </div>
        </div>

        {(about.expositions ?? []).length > 0 ? (
          <section className={styles.section}>
            <h2 className={styles.sectionHeading}>{about.expositionsHeading}</h2>
            <ul className={styles.expositions}>
              {(about.expositions ?? []).map((row, i) => (
                <li key={row.id ?? i}>
                  {row.year} {row.title}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className={styles.section}>
          <h2 className={styles.sectionHeading}>{about.contact?.heading}</h2>

          <div className={styles.contactLayout}>
            <div className={styles.details}>
              {about.contact?.location ? <p>{about.contact.location}</p> : null}
              {about.contact?.email ? (
                <a className={styles.email} href={`mailto:${about.contact.email}`}>
                  {about.contact.email}
                </a>
              ) : null}
              <div className={styles.social}>
                <SocialLinks />
              </div>
            </div>

            <ContactForm submitLabel={about.contact?.submitLabel} />
          </div>
        </section>
      </div>

      <ProjectNav />
    </>
  )
}
