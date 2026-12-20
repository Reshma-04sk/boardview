import { Credits } from '@/components/Credits'
import { Experience } from '@/components/Experience'
import { Hero } from '@/components/chapters/Hero'
import { Brains } from '@/components/chapters/Brains'
import { ChapterStub } from '@/components/chapters/ChapterStub'
import { Motion } from '@/components/chapters/Motion'
import { Senses } from '@/components/chapters/Senses'
import { Teardown } from '@/components/chapters/Teardown'
import { chapters } from '@/content/chapters'

/**
 * Server-rendered story. Every chapter is a real <section> with real text, so the
 * page reads and indexes without WebGL. <Experience> adds the stage and the UI chrome.
 */
export default function Page() {
  const [hero, brains, teardown, senses, motion, ...rest] = chapters
  return (
    <Experience>
      <main id="main">
        <Hero chapter={hero} />
        <Brains chapter={brains} />
        <Teardown chapter={teardown} />
        <Senses chapter={senses} />
        <Motion chapter={motion} />
        {rest.map((c) => (
          <ChapterStub key={c.id} chapter={c} />
        ))}
      </main>
      <Credits />
    </Experience>
  )
}
