import type { Metadata } from 'next'
import { Credits } from '@/components/Credits'
import { Experience } from '@/components/Experience'
import { Hero } from '@/components/chapters/Hero'
import { Brains } from '@/components/chapters/Brains'
import { Fundamentals } from '@/components/chapters/Fundamentals'
import { Motion } from '@/components/chapters/Motion'
import { Outro } from '@/components/chapters/Outro'
import { Projects } from '@/components/chapters/Projects'
import { Senses } from '@/components/chapters/Senses'
import { Talk } from '@/components/chapters/Talk'
import { Teardown } from '@/components/chapters/Teardown'
import { Wiring } from '@/components/chapters/Wiring'
import { chapters } from '@/content/chapters'

/** Title and share card come from the layout. */
export const metadata: Metadata = { alternates: { canonical: '/' } }

/**
 * Server-rendered story. Every chapter is a real <section> with real text, so the
 * page reads and indexes without WebGL. <Experience> adds the stage and the UI chrome.
 */
export default function Page() {
  const [hero, brains, teardown, senses, motion, wiring, talk, fundamentals, projects, powerOn] =
    chapters
  return (
    <Experience>
      <main id="main">
        <Hero chapter={hero} />
        <Brains chapter={brains} />
        <Teardown chapter={teardown} />
        <Senses chapter={senses} />
        <Motion chapter={motion} />
        <Wiring chapter={wiring} />
        <Talk chapter={talk} />
        <Fundamentals chapter={fundamentals} />
        <Projects chapter={projects} />
        <Outro chapter={powerOn} />
      </main>
      <Credits />
    </Experience>
  )
}
