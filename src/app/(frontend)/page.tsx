import { HeroSlideshow } from '../../components/HeroSlideshow'
import { PortfolioGrid } from '../../components/PortfolioGrid'
import { ProjectNav } from '../../components/ProjectNav'
import { SocialLinks } from '../../components/SocialLinks'
import { getHomePage } from '../../lib/payload'
import type { Media, Project } from '../../payload-types'

export default async function Home() {
  const home = await getHomePage()

  const slides = (home.slides ?? [])
    .map((s) => s.image)
    .filter((m): m is Media => typeof m === 'object' && m !== null)

  const featured = (home.featured ?? [])
    .map((f) => f.project)
    .filter((p): p is Project => typeof p === 'object' && p !== null)

  return (
    <>
      <HeroSlideshow slides={slides} intervalMs={home.slideIntervalMs} />
      <SocialLinks variant="rail" />
      <ProjectNav />
      <PortfolioGrid heading={home.portfolioHeading} projects={featured} />
    </>
  )
}
