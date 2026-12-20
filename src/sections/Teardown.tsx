import { useRef } from 'react'
import { layers } from '../data/content'
import { gsap } from '../lib/scroll'
import { useGsap } from '../lib/useGsap'

/**
 * Exploded view. The 3D layers separate as the beat runs from 2.05 to 2.75
 * (see KEYFRAMES); here the legend counts up in step, one row per layer.
 */
export function Teardown() {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    })
    tl.from('.teardown__title .word', { yPercent: 100, autoAlpha: 0, stagger: 0.05, duration: 0.3 })
      .from('.layer', { x: 40, autoAlpha: 0, stagger: 0.12, duration: 0.3 }, 0.25)
      .fromTo(
        '.teardown__count',
        { innerText: 0 },
        { innerText: 5, snap: { innerText: 1 }, duration: 0.6 },
        0.25,
      )
      .to({}, { duration: 0.3 }) // hold the full legend before the section ends
  })

  return (
    <section ref={root} id="teardown" className="section teardown" data-beat="2">
      <div className="sticky">
        <div className="container teardown__grid">
          <div className="teardown__legend">
            <p className="eyebrow">Exploded view</p>
            <h2 className="teardown__title headline">
              {'Five layers in nine millimetres.'.split(' ').map((w) => (
                <span className="word-mask" key={w}>
                  <span className="word">{w}&nbsp;</span>
                </span>
              ))}
            </h2>
            <p className="teardown__counter mono">
              <span className="teardown__count">0</span> / 5 layers
            </p>
            <ol className="layers">
              {layers.map((l) => (
                <li className="layer" key={l.index}>
                  <span className="mono">{l.index}</span>
                  <strong>{l.name}</strong>
                  <em>{l.note}</em>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
