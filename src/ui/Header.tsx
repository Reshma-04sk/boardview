import { useRef } from 'react'
import { nav } from '../data/content'
import { gsap, ScrollTrigger, scrollToId } from '../lib/scroll'
import { useGsap } from '../lib/useGsap'

/** Minimal top bar. Hides while scrolling down, returns on scroll up. */
export function Header() {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    const show = gsap.quickTo(root.current!, 'yPercent', { duration: 0.5, ease: 'power3' })
    ScrollTrigger.create({
      start: 120,
      end: 'max',
      onUpdate: (self) => show(self.direction === 1 ? -110 : 0),
      onLeaveBack: () => show(0),
    })
  })

  return (
    <header ref={root} className="header">
      <a
        className="header__brand"
        href="#top"
        onClick={(e) => {
          e.preventDefault()
          scrollToId('top')
        }}
      >
        <span className="header__mark" aria-hidden="true" />
        boardview
      </a>
      <nav aria-label="Sections">
        <ul>
          {nav.map((n) => (
            <li key={n.id}>
              <a
                href={`#${n.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  scrollToId(n.id)
                }}
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
