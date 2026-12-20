import { useRef, useState } from 'react'
import { specSteps } from '../data/content'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { useGsap } from '../lib/useGsap'

/**
 * Pinned spec reveal. The section is 400vh tall with a sticky 100vh stage
 * (CSS `position: sticky`), so no GSAP pin spacer shifts the section tops
 * the 3D beat tracker measures. Scroll progress picks the active step; the
 * 3D camera follows the same scroll through the shared beat.
 */
export function Specs() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  useGsap(root, () => {
    ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const i = Math.min(specSteps.length - 1, Math.floor(self.progress * specSteps.length))
        setActive((prev) => (prev === i ? prev : i))
        gsap.set('.specs__bar i', { scaleY: self.progress })
      },
    })
  })

  return (
    <section ref={root} id="specs" className="section specs" data-beat="1">
      <div className="sticky">
        <div className="container specs__grid">
          <div className="specs__rail" aria-hidden="true">
            <span className="specs__bar">
              <i />
            </span>
            <ol>
              {specSteps.map((s, i) => (
                <li key={s.index} className={i === active ? 'is-active' : undefined}>
                  {s.index}
                </li>
              ))}
            </ol>
          </div>
          <div className="specs__steps">
            {specSteps.map((s, i) => (
              <article
                key={s.index}
                className={`spec-step${i === active ? ' is-active' : ''}`}
                aria-hidden={i !== active}
              >
                <p className="eyebrow">
                  <span className="mono">{s.index}</span> {s.kicker}
                </p>
                <h2 className="headline">{s.title}</h2>
                <p className="body">{s.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
