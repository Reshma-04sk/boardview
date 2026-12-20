import { useRef } from 'react'
import { marquee, numbers } from '../data/content'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/motion'
import { useGsap } from '../lib/useGsap'

/**
 * Counters that run up when the row enters, and a marquee whose speed and
 * direction follow scroll velocity (scroll up and it runs backwards).
 */
export function Numbers() {
  const root = useRef<HTMLElement>(null)

  useGsap(root, () => {
    if (prefersReducedMotion()) return

    gsap.utils.toArray<HTMLElement>('.stat__value').forEach((el) => {
      const target = Number(el.dataset.value)
      const decimals = Number(el.dataset.decimals)
      const counter = { v: 0 }
      gsap.to(counter, {
        v: target,
        duration: 2,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
        onUpdate: () => {
          el.textContent = counter.v.toFixed(decimals)
        },
      })
    })

    // Marquee: a looping tween whose timeScale follows scroll velocity.
    const loop = gsap.to('.marquee__track', {
      xPercent: -50,
      ease: 'none',
      duration: 28,
      repeat: -1,
    })
    let direction = 1
    ScrollTrigger.create({
      trigger: root.current,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        direction = self.direction
        const boost = 1 + Math.min(6, Math.abs(self.getVelocity()) / 400)
        gsap.to(loop, { timeScale: direction * boost, duration: 0.2, overwrite: true })
        gsap.to(loop, { timeScale: direction, duration: 1.2, delay: 0.2, ease: 'power2.out' })
      },
    })
  })

  return (
    <section ref={root} id="numbers" className="section numbers" data-beat="5">
      <div className="container">
        <p className="eyebrow">By the numbers</p>
        <dl className="stats">
          {numbers.map((n) => (
            <div className="stat" key={n.label}>
              <dt>{n.label}</dt>
              <dd>
                <span className="stat__value" data-value={n.value} data-decimals={n.decimals}>
                  {n.value.toFixed(n.decimals)}
                </span>
                <span className="stat__suffix">{n.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[0, 1].map((copy) => (
            <span className="marquee__group" key={copy}>
              {marquee.map((m) => (
                <span key={m}>
                  {m}
                  <i>✦</i>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
