import { Credits } from '@/components/Credits'
import { Experience } from '@/components/Experience'
import { Hero } from '@/components/chapters/Hero'
import { ChapterStub } from '@/components/chapters/ChapterStub'
import { chapters } from '@/content/chapters'

/**
 * Server-rendered story. Every chapter is a real <section> with real text, so the
 * page reads and indexes without WebGL. <Experience> adds the stage and the UI chrome.
 */
export default function Page() {
  const [hero, ...rest] = chapters
  return (
    <Experience>
      <main id="main">
        <Hero chapter={hero} />
        {rest.map((c) => (
          <ChapterStub key={c.id} chapter={c} />
        ))}
      </main>
      <Credits />
    </Experience>
  )
}
