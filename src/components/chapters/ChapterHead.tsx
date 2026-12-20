import type { Chapter } from '@/content/chapters'

/** Chapter number, title and line: the same masthead on every story chapter. */
export function ChapterHead({ chapter, className = '' }: { chapter: Chapter; className?: string }) {
  return (
    <header className={className}>
      <p className="label text-copper">Ch {chapter.index}</p>
      <h2 id={`${chapter.id}-title`} className="display mt-3 text-[clamp(2.4rem,5.4vw,5rem)]">
        {chapter.title}
      </h2>
      <p className="mt-4 max-w-[30ch] text-lead leading-snug text-bone-dim">{chapter.line}</p>
    </header>
  )
}
