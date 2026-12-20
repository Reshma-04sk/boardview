import { useRef } from 'react'
import { columns } from '../data/content'
import { gsap } from '../lib/scroll'
import { REDUCED_QUERY } from '../lib/motion'
import { useGsap } from '../lib/useGsap'

/** Opposing column speeds, in % of each column's height over the section's scroll. */
const SPEEDS = [-28, 18, -42]

/**
 * Three columns of use-case tiles. Each column scrubs at its own speed and
 * direction, so the grid shears as you scroll past.
 */
export function Columns() {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    const mm = gsap.matchMedia()
    mm.add(`not ${REDUCED_QUERY}`, () => {
      gsap.utils.toArray<HTMLElement>('.col').forEach((col, i) => {
        gsap.fromTo(
          col,
          { yPercent: -SPEEDS[i] / 2 },
          {
            yPercent: SPEEDS[i] / 2,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      })
      gsap.from('.columns__head > *', {
        y: 40,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.columns__head', start: 'top 80%' },
      })
    })
    return () => mm.revert()
  })

  return (
    <section ref={root} id="uses" className="section columns" data-beat="4">
      <div className="container">
        <header className="columns__head">
          <p className="eyebrow">What people build</p>
          <h2 className="headline">One camera, a thousand jobs.</h2>
        </header>
        <div className="columns__grid">
          {columns.map((col, i) => (
            <ul className="col" key={i}>
              {col.map((t, j) => (
                <li className={`tile tile--${(i + j) % 3}`} key={t}>
                  <span className="mono">{String(i * 4 + j + 1).padStart(2, '0')}</span>
                  <strong>{t}</strong>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
