import type { Chapter } from '@/content/chapters'

/**
 * Placeholder chapter used until its phase is built: real heading and line,
 * correct beat and scroll length, so navigation and the camera path work today.
 */
export function ChapterStub({ chapter }: { chapter: Chapter }) {
  return (
    <section
      id={chapter.id}
      data-beat={chapter.beat}
      aria-labelledby={`${chapter.id}-title`}
      className="relative min-h-[120svh] border-t border-bone-faint"
    >
      <div className="grid-12 pt-[22vh]">
        <p className="label col-span-12 text-copper md:col-span-2">Ch {chapter.index}</p>
        <div className="col-span-12 md:col-span-7 md:col-start-4">
          <h2 id={`${chapter.id}-title`} className="display text-[clamp(2.5rem,7vw,6rem)]">
            {chapter.title}
          </h2>
          <p className="mt-6 max-w-[34ch] text-lead text-bone-dim">{chapter.line}</p>
          <p className="label mt-10 text-bone-dim">
            <span
              className="mr-2 inline-block size-1.5 rounded-full bg-copper align-middle"
              aria-hidden="true"
            />
            In assembly: next phase
          </p>
        </div>
      </div>
    </section>
  )
}
