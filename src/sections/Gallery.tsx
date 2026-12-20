import { useRef } from 'react'
import { galleryCards } from '../data/content'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { MOBILE_QUERY, REDUCED_QUERY } from '../lib/motion'
import { useGsap } from '../lib/useGsap'
import { CardVisual } from './CardVisual'

/**
 * Horizontal gallery: vertical scroll moves a track of cards sideways.
 * The section's height is set from the track width, so one pixel of
 * vertical scroll moves the track one pixel. Cards skew with scroll speed,
 * which makes fast flicks feel physical. On phones and with reduced motion
 * the cards simply stack vertically (handled by gsap.matchMedia + CSS).
 */
export function Gallery() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useGsap(root, () => {
    const mm = gsap.matchMedia()
    mm.add(`not ${MOBILE_QUERY} and not ${REDUCED_QUERY}`, () => {
      const section = root.current!
      const rail = track.current!
      const distance = () => Math.max(0, rail.scrollWidth - window.innerWidth)

      // Height = horizontal travel + one screen, recomputed on every refresh.
      const size = () => {
        section.style.height = `${distance() + window.innerHeight}px`
      }
      size()
      ScrollTrigger.addEventListener('refreshInit', size)

      gsap.to(rail, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })

      // Velocity skew: quickTo reuses one tween instead of creating one per scroll event.
      const skew = gsap.quickTo('.gcard', 'skewX', { duration: 0.5, ease: 'power3' })
      const parallax = gsap.utils.toArray<HTMLElement>('.gcard__visual')
      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          skew(gsap.utils.clamp(-8, 8, self.getVelocity() / -300))
          // Each illustration drifts against the track for depth.
          parallax.forEach((el, i) =>
            gsap.set(el, { xPercent: (self.progress - i / parallax.length) * 30 }),
          )
        },
        onLeave: () => skew(0),
        onLeaveBack: () => skew(0),
      })

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', size)
        section.style.height = ''
        st.kill()
      }
    })
    return () => mm.revert()
  })

  return (
    <section ref={root} id="gallery" className="section gallery" data-beat="3">
      <div className="sticky gallery__sticky">
        <header className="container gallery__head">
          <p className="eyebrow">Inside the module</p>
          <h2 className="headline">Small numbers. Big pictures.</h2>
        </header>
        <div ref={track} className="gallery__track">
          {galleryCards.map((c, i) => (
            <article className="gcard" key={c.id}>
              <div className="gcard__visual" aria-hidden="true">
                <CardVisual kind={c.visual} />
              </div>
              <div className="gcard__body">
                <p className="eyebrow">
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span> {c.kicker}
                </p>
                <h3>{c.title}</h3>
                <p className="body">{c.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
