import type { Metadata } from 'next'
import Link from 'next/link'
import { ExploreFrame } from '@/components/explore/ExploreShell'

export const metadata: Metadata = { title: 'Page not found · SILICON' }

/** Unknown URLs and unknown part ids. Next adds the noindex tag and the 404 status. */
export default function NotFound() {
  return (
    <ExploreFrame>
      <div className="flex min-h-svh flex-col items-center justify-center px-6 text-center">
        <p className="label text-copper">404 · No connection</p>
        <h1 className="display mt-3 text-[clamp(2.25rem,7vw,6rem)]">Open circuit</h1>
        <p className="mt-4 max-w-[34ch] text-lead leading-snug text-bone-dim">
          Nothing is wired to this address. The story and the parts library still are.
        </p>
        <ul className="mt-8 flex flex-wrap justify-center gap-3">
          <li>
            <Link
              href="/explore"
              className="label inline-block border border-copper px-4 py-2.5 text-copper transition-colors duration-150 hover:bg-copper hover:text-void"
            >
              Explore the parts →
            </Link>
          </li>
          <li>
            <Link
              href="/"
              className="label inline-block border border-bone-faint px-4 py-2.5 text-bone transition-colors duration-150 hover:border-copper hover:text-copper"
            >
              Back to the story
            </Link>
          </li>
        </ul>
      </div>
    </ExploreFrame>
  )
}
